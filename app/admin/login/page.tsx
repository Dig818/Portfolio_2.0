import Link from "next/link";
import { redirect } from "next/navigation";
import { ownerState, sessionClient } from "../owner";
import { logout } from "../actions";
import { LoginForm } from "./form";

type Query = Promise<Record<string, string | string[] | undefined>>;

export default async function Login({ searchParams }: { searchParams: Query }) {
  const query = await searchParams;
  const client = await sessionClient();
  if (!client) return <><h1>Unavailable</h1><p>Owner access is not configured.</p></>;
  const owner = await ownerState(client);
  const reset = query.step === "reset";
  if (owner?.authorized && !reset) redirect("/admin");
  const mode = owner
    ? owner.authorized ? "password" : owner.enrolled ? "verify" : "enroll"
    : query.step === "send" ? "send" : query.step === "code" ? "recover" : "login";
  return <>
    {!owner && query.expired && <p role="status">Sign in to continue. Your session may have expired.</p>}
    {!owner && query.changed && <p role="status">Password changed. Sign in again.</p>}
    <LoginForm factors={owner?.factors.filter(f=>f.factor_type==="totp" && f.status==="verified").map(f=>({id:f.id,label:f.friendly_name || "Original app"})) ?? []} key={mode} mode={mode} reset={reset} />
    {owner ? <form action={logout}><button className="owner-link">Sign out</button></form>
      : mode === "login" ? <Link className="owner-link" href="/admin/login?step=send">Forgot password?</Link>
      : <Link className="owner-link" href="/admin/login">Back to sign in</Link>}
  </>;
}
