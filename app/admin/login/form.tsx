"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { authenticate, type Feedback } from "../actions";

const screens = {
  login: ["Sign in", "Continue"],
  send: ["Recovery", "Send recovery code"],
  recover: ["Check email", "Verify recovery code"],
  enroll: ["Two-step login", "Set up authenticator"],
  verify: ["Verify", "Verify code"],
  password: ["New password", "Save password"],
};

export function LoginForm({ mode, reset, factors }: { factors:{id:string;label:string}[]; mode: keyof typeof screens; reset: boolean }) {
  const [setup, setSetup] = useState<Feedback["setup"]>();
  const [state, submit, pending] = useActionState<Feedback, FormData>(async (_, form) => {
    const result = await authenticate(form);
    if (result.setup) setSetup(result.setup);
    return { error: result.error };
  }, {});
  const action = setup ? "verify" : mode;
  return <>
    <h1>{screens[mode][0]}</h1>
    {mode === "send" && <p>Enter your owner email to request a recovery code.</p>}
    {mode === "recover" && <p>If the account exists, check your inbox for a one-time code.</p>}
    {mode === "enroll" && <p>Pair an authenticator app to protect your portfolio.</p>}
    {setup && <>
      <Image unoptimized src={setup.qr} width={180} height={180} alt="Scan with your authenticator app" />
      <details><summary>Enter setup key manually</summary><code>{setup.secret}</code></details>
    </>}
    <form action={submit}>
      <input type="hidden" name="action" value={action} />
      {reset && <input type="hidden" name="reset" value="1" />}
      {mode==="verify" && factors.length>1 && <label>Authenticator<select name="factor">
        {factors.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}
      </select></label>}
      {setup && <input type="hidden" name="factor" value={setup.id} />}
      {["login","send","recover"].includes(mode) &&
        <label>Email<input type="email" name="email" autoComplete="username" required maxLength={254} /></label>}
      {mode === "login" && <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>}
      {mode === "password" && <>
        <label>New password (12–128 characters)<input type="password" name="password" autoComplete="new-password" required minLength={12} maxLength={128} /></label>
        <label>Confirm password<input type="password" name="confirm" autoComplete="new-password" required /></label>
      </>}
      {(action === "verify" || action === "recover") &&
        <label>{action === "verify" ? "Authenticator code" : "Email code"}
          <input name="code" inputMode="numeric" autoComplete="one-time-code" required pattern={action === "verify" ? "[0-9]{6}" : "[0-9]{6,10}"} />
        </label>}
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? "Please wait…" : screens[action][1]}</button>
    </form>
  </>;
}
