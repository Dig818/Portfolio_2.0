"use server";

import { redirect } from "next/navigation";
import { ownerState, requireOwner, sessionClient } from "./owner";

type Setup = { id: string; qr: string; secret: string };
export type Feedback = { error?: string; setup?: Setup };

// Single-process backstop for this single-owner development site.
// Keep Supabase Auth limits enabled across instances.
const attempts = new Map<string, number[]>();
function limited(group: string, max: number) {
  const now = Date.now();
  const recent = (attempts.get(group) ?? []).filter(time => now - time < 60_000);
  if (recent.length >= max) return true;
  attempts.set(group, [...recent, now]);
  return false;
}

export async function logout() {
  const client = await sessionClient(true);
  await client?.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function rotateAuthenticator(form:FormData):Promise<Feedback & {message?:string}> {
  const client=await requireOwner(true);
  const owner=await ownerState(client);
  const code=String(form.get("code")??"");
  const id=String(form.get("factor")??"");
  const failure={error:"Check the authenticator code and try again."};
  if (!owner?.authorized || !/^\d{6}$/.test(code)) return failure;
  if (limited("factor",8)) return {error:"Wait one minute before trying another code."};
  const mfa=client.auth.mfa;
  const factors=owner.factors.filter(f=>f.factor_type==="totp");
  const old=factors.find(f=>f.status==="verified");
  if (!old) return failure;
  if (!id) {
    if ((await mfa.challengeAndVerify({factorId:old.id,code})).error) return failure;
    for (const factor of factors.filter(f=>f.status==="unverified")) {
      await mfa.unenroll({factorId:factor.id});
    }
    const {data,error}=await mfa.enroll({factorType:"totp",issuer:"DK Portfolio",friendlyName:"Portfolio "+Date.now()});
    if (error) return {error:"Could not pair a new app. Your existing authenticator still works."};
    const svg=data.totp.qr_code.slice(data.totp.qr_code.indexOf(",")+1);
    return {setup:{id:data.id,qr:"data:image/svg+xml,"+encodeURIComponent(svg),secret:data.totp.secret}};
  }
  if (!factors.some(f=>f.status==="unverified" && f.id===id) ||
      (await mfa.challengeAndVerify({factorId:id,code})).error) return failure;
  // Never retire an existing factor until the new device has proved possession.
  const {error}=await mfa.unenroll({factorId:old.id});
  return {message:error?"New app verified. The previous app is still paired. Keep both until you review your factors.":"Authenticator replaced. Use the new app next time you sign in."};
}

export async function authenticate(form: FormData): Promise<Feedback> {
  const field = (key: string) => String(form.get(key) ?? "");
  const action = field("action");
  const email = field("email").trim();
  const password = field("password");
  const token = field("code").trim();
  const reset = field("reset") === "1";
  const failure = { error: "We couldn’t verify your details. Check them and try again." };
  const slow = { error: "Too many attempts. Wait one minute and try again." };
  const client = await sessionClient(true);
  if (!client) return { error: "Sign-in is unavailable. Check the server configuration." };
  const auth = client.auth;

  if (action === "send") {
    if (limited("send", 3)) return slow;
    if (email.length > 254 || !email.includes("@")) return failure;
    await auth.resetPasswordForEmail(email);
    redirect("/admin/login?step=code");
  }

  if (action === "login" || action === "recover") {
    if (limited("login", 8)) return slow;
    if (!email || email.length > 254 || password.length > 1024) return failure;
    const result = action === "login"
      ? await auth.signInWithPassword({ email, password })
      : await auth.verifyOtp({ email, token, type: "recovery" });
    if (result.error || !result.data.user) return failure;
    if (result.data.user.id !== process.env.ADMIN_USER_ID) {
      await auth.signOut({ scope: "local" });
      return failure;
    }
    redirect(action === "recover" ? "/admin/login?step=reset" : "/admin/login");
  }

  if (action === "password") {
    const verified = await requireOwner(true);
    if (password.length < 12 || password.length > 128 || password !== field("confirm")) {
      return { error: "Use 12–128 characters and enter the same password twice." };
    }
    const { error } = await verified.auth.updateUser({ password });
    if (error) return { error: "Couldn’t change your password. Try a different password or restart recovery." };
    await verified.auth.signOut();
    redirect("/admin/login?changed=1");
  }

  const owner = await ownerState(client);
  if (!owner) redirect("/admin/login?expired=1");
  if (limited("factor", 8)) return slow;
  if (action === "enroll" && !owner.enrolled) {
    for (const factor of owner.factors) {
      if (factor.factor_type === "totp" && factor.status === "unverified") {
        await auth.mfa.unenroll({ factorId: factor.id });
      }
    }
    const { data, error } = await auth.mfa.enroll({ factorType: "totp", issuer: "DK Portfolio" });
    if (error) return { error: "Couldn’t set up your authenticator. Check Supabase MFA settings." };
    const svg = data.totp.qr_code.slice(data.totp.qr_code.indexOf(",") + 1);
    return { setup: { id: data.id, qr: "data:image/svg+xml," + encodeURIComponent(svg), secret: data.totp.secret } };
  }

  if (action === "verify") {
    const factor = owner.factors.find(f => f.factor_type === "totp" &&
      (owner.enrolled ? f.status === "verified" && (!field("factor") || f.id===field("factor")) : f.id === field("factor")));
    if (!factor || !/^\d{6}$/.test(token)) return failure;
    const { error } = await auth.mfa.challengeAndVerify({ factorId: factor.id, code: token });
    if (error) return failure;
    redirect(reset ? "/admin/login?step=reset" : "/admin");
  }
  return failure;
}
