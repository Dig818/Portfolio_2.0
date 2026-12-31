"use client";

import { useRef, useState, type FormEvent } from "react";
import "./contact-form.css";

const prompts = {
  Project:"What are you making? A rough idea is enough.",
  Hiring:"Tell me about the team, the role and the timing.",
  Hello:"What’s on your mind?",
};

export function ContactForm({preview}:{preview:boolean}) {
  const [topic,setTopic] = useState<keyof typeof prompts>("Project");
  const [length,setLength] = useState(0);
  const [state,setState] = useState<"ready"|"sending"|"sent">("ready");
  const [error,setError] = useState("");
  const id = useRef("");
  const busy = state === "sending";

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview || state !== "ready") return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!String(fields.name).trim() || String(fields.body).trim().length<10) {
      setError("Include your name and at least 10 characters in your message.");
      return;
    }
    setError("");
    setState("sending");
    try {
      id.current ||= crypto.randomUUID?.() ?? "";
      const res = await fetch("/api/contact",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...fields,id:id.current || undefined}),
        signal:AbortSignal.timeout(15000),
      });
      if (res.status===204) {
        setState("sent");
        return;
      }
      if (res.status===429) setError("Too many requests. Try again in an hour or use email.");
      else if (res.status===400) setError("Check your name, email address and message.");
      else throw new Error();
    } catch {
      setError("Couldn’t confirm receipt. Try again or use the contact links.");
    }
    setState("ready");
  }

  return <form method="post" action="/api/contact" className="brief" onSubmit={submit} aria-label="Send a message"
    onChange={()=>{id.current="";setError("");}}>
    <div className="brief-head">
      <span className="monogram" aria-hidden="true" />
      <span>Contact sheet</span>
      <span className="pass-barcode" aria-hidden="true" />
    </div>
    <div role="status">{state==="sent" && <div className="brief-receipt">
      <strong>Received ✓</strong>
      <p>Thanks for reaching out. Your message is in my inbox.</p>
      <button type="button" onClick={()=>{
        id.current=""; setState("ready"); setLength(0); setTopic("Project");
      }}>Send another ↗</button>
    </div>}</div>
    {state!=="sent" && <>
      <fieldset disabled={busy}>
        <legend className="sr-only">What’s this about?</legend>
        <div className="brief-topics">{(Object.keys(prompts) as (keyof typeof prompts)[]).map(item=>
          <label key={item}>
            <input className="sr-only" type="radio" name="topic" value={item}
              checked={topic===item} onChange={()=>setTopic(item)} />
            <span>{item}</span>
          </label>)}</div>
        <input hidden name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <label className="brief-field">Name
          <input required name="name" autoComplete="name" maxLength={80} placeholder="Your name" />
        </label>
        <label className="brief-field">Email
          <input required type="email" name="email" autoComplete="email" maxLength={254} placeholder="you@example.com" />
        </label>
        <label className="brief-field">Message
          <small aria-hidden>{length} / 2500</small>
          <textarea required name="body" minLength={10} maxLength={2500} rows={3}
            data-lenis-prevent="" placeholder={prompts[topic]} onChange={e=>setLength(e.target.value.length)} />
        </label>
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <div className="brief-stub">
        <button disabled={busy || preview}>
          {preview ? "Preview only" : busy ? "Sending…" : "Send message"}
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" width="24" height="24">
            <path d="m2 10 19-7-7 19-3-9-9-3ZM11 13 21 3" />
          </svg>
        </button>
      </div>
    </>}
  </form>;
}
