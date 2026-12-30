"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { rotateAuthenticator, type Feedback } from "../actions";

export function Account({indexing}:{indexing:boolean}) {
  const [setup,setSetup]=useState<Feedback["setup"]>();
  const [state,submit,pending]=useActionState<Feedback & {message?:string},FormData>(async (_,form)=>{
    const result=await rotateAuthenticator(form);
    if (!result.error) setSetup(result.setup);
    return {error:result.error,message:result.message};
  },{});
  return <section className="owner-settings">
    <p>{indexing?"Indexing enabled for digdarshankhadka.com.np":"Indexing off for this address. Publishing copy won’t enable indexing."}</p>
    <details onToggle={event=>{if(!event.currentTarget.open) setSetup(undefined);}}>
      <summary>Private account · Two-step sign-in enabled</summary>
      <p>Account changes take effect immediately. Changing your password signs you out.</p>
      <div className="controls"><Link prefetch={false} className="desk-link" href="/admin/login?step=reset">Change password</Link></div>
      <form className="field-stack" action={submit}>
        <h2>Replace authenticator</h2>
        <p>Keep your current app until the replacement is verified. Use a fresh code.</p>
        {setup && <>
          <input type="hidden" name="factor" value={setup.id}/>
          <Image unoptimized width={200} height={200} src={setup.qr} alt="Scan with your new authenticator"/>
          <details><summary>Manual setup key</summary><code>{setup.secret}</code></details>
        </>}
        <label className="input-line">{setup?"New app code":"Current app code"}
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required/>
        </label>
        <button disabled={pending} className="desk-link">{setup?"Verify and replace":"Pair new app"}</button>
        {state.error && <p role="alert">{state.error}</p>}
        {state.message && <p role="status">{state.message}</p>}
      </form>
    </details>
  </section>;
}
