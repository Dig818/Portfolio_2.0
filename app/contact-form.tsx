"use client";

import { useRef, useState, type FormEvent } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import "./contact-form.css";

const modeMotion = {
  slider: { duration: .3, ease: "power3.out", clearProps: "transform" },
  exit: { opacity: 0, duration: .14, ease: "power3.out" },
  enter: { y: 10, opacity: 0, duration: .28, ease: "power3.out", clearProps: "transform,opacity" },
  enterAt: .04,
  stamp: { scale: 1.2, opacity: 0, duration: .32, ease: "power4.out" },
};

const topics = ["Project", "Hiring", "Hello"] as const;
type Topic = typeof topics[number];
const modes = {
  Project: {
    title: "Project inquiry", label: "What do you need?",
    options: ["Landing Page", "Full Website", "UI/UX", "Motion / Redesign"],
    prompt: "We’re launching a studio site in June. We need a homepage and a work archive. Our budget is…",
    message: "Project brief", send: "Send brief", receipt: "Your brief is in my inbox. Thanks for the details.",
  },
  Hiring: {
    title: "Role inquiry", label: "How would we work together?",
    options: ["Full-Time", "Contract", "Freelance", "Part-Time"],
    prompt: "Which team would I join? Share the role, location and a link to the job or studio.",
    message: "Role details", send: "Send opportunity", receipt: "Thanks for thinking of me. I’ve received the role details.",
  },
  Hello: {
    title: "A note to DK", label: "What’s on your mind?",
    options: ["Design & motion", "Grab momo in KTM", "Collab idea", "Just saying hi"],
    prompt: "Hi Digdarshan, I came across your work and…",
    message: "Your note", send: "Send a note", receipt: "Your note made it to Kathmandu. Thanks for saying hi!",
  },
};
const icebreakers: Record<string,string> = {
  "Design & motion": "I keep replaying this interaction. How would you build it?",
  "Grab momo in KTM": "I know a spot in Kathmandu with great jhol momo. Free this week?",
  "Collab idea": "I’ve been sketching something. Want to make it together?",
  "Just saying hi": "Namaste from…",
};

export function ContactForm({preview}:{preview:boolean}) {
  const [topic,setTopic] = useState<Topic>("Project");
  const [previous,setPrevious] = useState<Topic | null>(null);
  const [choices,setChoices] = useState<Record<Topic,string>>({Project:"", Hiring:"", Hello:""});
  const [message,setMessage] = useState("");
  const [role,setRole] = useState("");
  const [state,setState] = useState<"ready"|"sending"|"sent">("ready");
  const [error,setError] = useState("");
  const [requestId, setRequestId] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const sliderFrom = useRef(0);
  const busy = state === "sending";
  const sent = state === "sent";
  const mode = modes[topic];
  const choice = choices[topic];
  const tag = topic === "Project" ? "Scope" : topic === "Hiring" ? "Engagement" : "Icebreaker";
  const details = [
    choice && tag+" — "+choice,
    topic === "Hiring" && role.trim() && "Team / role — "+role.trim(),
  ].filter(Boolean).join("\n");
  const body = (details ? details+"\n\n" : "") + message.trim();
  const remaining = 2500 - body.length;

  function switchMode(next: Topic) {
    // Start from the visible position even if another arrow key interrupts a slide.
    const slider = form.current?.querySelector(".topic-slider");
    sliderFrom.current = (topics.indexOf(topic) - topics.indexOf(next)) * 100
      + (slider ? Number(gsap.getProperty(slider, "xPercent")) : 0);
    setPrevious(topic);
    setTopic(next);
  }

  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      if (sent) {
        gsap.from(".brief-receipt strong", { ...modeMotion.stamp });
      } else if (previous) {
        const changing = form.current!.querySelectorAll(".mode-in, textarea:placeholder-shown");
        gsap.timeline()
          .from(".topic-slider", { ...modeMotion.slider, xPercent: sliderFrom.current })
          .fromTo(".mode-out", { opacity: 1 }, { ...modeMotion.exit }, 0)
          .from(changing, { ...modeMotion.enter }, modeMotion.enterAt);
      }
    }, form.current!);
    return () => media.revert();
  }, {scope:form, dependencies:[topic,sent], revertOnUpdate:true});

  function resetFeedback() {
    setRequestId("");
    setError("");
  }

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview || state !== "ready" || remaining < 0) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!String(fields.name).trim() || message.trim().length < 10) {
      setError("Include your name and at least 10 characters in your message.");
      return;
    }
    setError("");
    setState("sending");
    try {
      const id = requestId || crypto.randomUUID?.();
      if (id) setRequestId(id);
      const response = await fetch("/api/contact", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...fields, body, id}),
        signal:AbortSignal.timeout(15000),
      });
      if (response.status === 204) {
        setState("sent");
        return;
      }
      if (response.status === 429) setError("Too many requests. Try again in an hour or use email.");
      else if (response.status === 400) setError("Check your name, email address and message.");
      else throw new Error();
    } catch {
      setError("Couldn’t confirm receipt. Try again or use the contact links.");
    }
    setState("ready");
  }

  function options(item:Topic, outgoing=false) {
    return <div key={item} inert={outgoing} className={outgoing ? "mode-out" : "mode-in"}>
      {item === "Hello" && <p className="greeting">Namaste! What’s on your mind?</p>}
      <div role="group" aria-label={modes[item].label} className="brief-options">
        {item !== "Hello" && <span>{modes[item].label}</span>}
        {modes[item].options.map(option =>
          <button key={option} type="button" aria-pressed={choices[item]===option}
            onClick={()=>{
              resetFeedback();
              setChoices({...choices,[item]:choices[item]===option ? "" : option});
            }}>{option}</button>)}
      </div>
      {item === "Hiring" && <label className="brief-field">Studio &amp; role (optional)
        <input value={role} maxLength={120} onChange={event=>setRole(event.target.value)}
          placeholder="Studio or team · Frontend developer" />
      </label>}
    </div>;
  }

  return <form data-topic={topic} ref={form} method="post" action="/api/contact" className="brief" onSubmit={submit}
    aria-label="Send a message" onChange={resetFeedback}>
    <div className="brief-sheet">
      <span className="laminate" aria-hidden="true" />
      <div className="brief-head">
        <span className="monogram" aria-hidden="true" />
        <span>{mode.title}</span>
        {topic === "Hello" ? <svg className="postmark" viewBox="0 0 102 46" fill="none"
          stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          {[14,20,26,32].map(y=><path key={y} d={`M2 ${y} q8 -5 16 0 t16 0 t16 0 t12 0`} />)}
          <g transform="rotate(-12 77 23)">
            <circle cx="77" cy="23" r="21" />
            <circle cx="77" cy="23" r="18" strokeDasharray="2 2" />
            <path d="M65 27l9-12 6 8 4-5 6 9zM71 19l4 1 2-1" />
            <circle cx="82" cy="14" r="1.5" fill="currentColor" />
          </g>
        </svg> : null}
        <span className="pass-barcode" aria-hidden="true" hidden={topic==="Hello"}><i className="scan" /></span>
      </div>
      <div role="status">{sent && <div className="brief-receipt">
        <strong>Received ✓</strong>
        <p>{mode.receipt}</p>
        <button type="button" onClick={()=>{
          resetFeedback();
          setState("ready");
          setMessage("");
          setRole("");
          setChoices({Project:"",Hiring:"",Hello:""});
          setPrevious(null);
          setTopic("Project");
        }}>Send another <span className="link-arrow" aria-hidden="true">↗</span></button>
      </div>}</div>
      {!sent && <>
        <fieldset disabled={busy}>
          <legend className="sr-only">What’s this about?</legend>
          <div className="brief-topics">
            <span className="topic-slider" style={{left:topics.indexOf(topic)*100/3+"%"}} aria-hidden />
            {topics.map(item=>
              <label key={item}>
                <input className="sr-only" type="radio" name="topic" value={item}
                  checked={topic===item} onChange={()=>switchMode(item)} />
                <span>{item}</span>
              </label>)}
          </div>
          <input hidden name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="brief-sender">
            <label className="brief-field">Name
              <input required name="name" autoComplete="name" maxLength={80} placeholder="Your name" />
            </label>
            <label className="brief-field">Email
              <input required type="email" name="email" autoComplete="email" maxLength={254}
                placeholder={topic==="Hiring" ? "you@studio.com" : "you@example.com"} />
            </label>
          </div>
          <div className="mode-stage">
            {previous && options(previous,true)}
            {options(topic)}
          </div>
          <label className="brief-field">{mode.message}
            <small aria-hidden>{body.length} / 2500</small>
            <textarea required name="body" minLength={10} maxLength={2500} rows={topic==="Hello" ? 2 : 3}
              aria-invalid={remaining<0} data-lenis-prevent="" value={message}
              placeholder={icebreakers[choice] ?? mode.prompt} onChange={event=>setMessage(event.target.value)} />
          </label>
        </fieldset>
        {remaining<0 ? <p role="alert">Shorten your message by {-remaining} characters to include your selections.</p>
          : error && <p role="alert">{error}</p>}
      </>}
    </div>
    {/* Keep the perforation and button attached to the same scrub after Send another. */}
    <div className="brief-stub" hidden={sent}>
      <span aria-hidden className="brief-rule" />
      <button type="submit" disabled={busy || preview || remaining<0}>
        {preview ? "Preview only" : busy ? "Sending…" : mode.send}
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" width="24" height="24">
          <path d="m2 10 19-7-7 19-3-9-9-3ZM11 13 21 3" />
        </svg>
      </button>
    </div>
  </form>;
}
