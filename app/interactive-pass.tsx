"use client";

import { useEffect, useRef, useState } from "react";
import { PassFront } from "./pass-front";
import type { Site } from "./site/model";
import { suspendPass } from "./pass-motion";

// The contour engraving rides on the foil, with no extra animation loop.
const ridge = <svg className="pass-ribbon" viewBox="0 0 180 64" fill="none" stroke="currentColor" aria-hidden="true">
  <circle cx="121" cy="21" r="15" fill="currentColor" />
  <polygon points="0,46 31,23 48,34 78,3 102,28 109,24 128,38 150,19 180,43 180,64 0,64"
    stroke="none" fill="var(--pass-paper)" />
  {Array.from({length:9},(_,i)=>{
    const t=i/8;
    const y=(base:number)=>base+(62-base)*t;
    return <path key={i} d={`M0 ${y(46)} L31 ${y(23)} 48 ${y(34)} 78 ${y(3)} 102 ${y(28)} 109 ${y(24)} 128 ${y(38)} 150 ${y(19)} 180 ${y(43)}`} />;
  })}
  <path d="M78 3 67 26 78 19 89 27ZM31 23 25 38 35 32 43 38ZM150 19 141 37 151 30 162 36Z" fill="currentColor" />
</svg>;

export function InteractivePass({site:{profile,homepage},preview}:{site:Site;preview:boolean}) {
  const contactEmail = profile.email;
  const passContent = {
    ...homepage, name:profile.first+" "+profile.last, role:homepage.passRole || profile.role,
    tools:homepage.passTools.map(name=>name==="Tailwind CSS"?"Tailwind":name),
  };
  const assembly = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [back, setBack] = useState(false);
  const [feedback, setFeedback] = useState("");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setFeedback("Copied ✓");
    } catch {
      setFeedback(contactEmail);
    }
  }
  useEffect(() => {
    if (feedback !== "Copied ✓") return;
    const timer = setTimeout(() => setFeedback(""), 2200);
    return () => clearTimeout(timer);
  }, [feedback]);
  useEffect(() => suspendPass(assembly.current!, card.current!), []);

  return (
    <div className="pass-stage">
      <div className="pass-assembly" ref={assembly}>
        <div className="pass-strap" aria-hidden="true">
          <svg width="1" height="1" fill="none">
            <path d="M0 0" />
            <path d="M0 0" className="strap-weave" />
            <path d="M0 0" className="strap-thread" />
          </svg>
          <span /><span /><span />
        </div>
        <div className="pass-hardware" data-back={back} aria-hidden="true">
          <div className="pass-buckle" />
          <div className="pass-clip" />
        </div>
        <div className="pass-perspective" ref={card}
          onPointerMove={({ currentTarget, pointerType, buttons, clientX, clientY }) => {
            if (pointerType !== "mouse" || buttons) return;
            const rect = currentTarget.getBoundingClientRect();
            const x = (clientX - rect.left) / rect.width;
            const y = (clientY - rect.top) / rect.height;
            currentTarget.style.setProperty("--cursor-x", x * 100 + "%");
            currentTarget.style.setProperty("--light-y", y * 100 + "%");
            currentTarget.style.setProperty("--pitch", (0.5 - y) * 10 + "deg");
            currentTarget.style.setProperty("--yaw", (x - 0.5) * 16 + "deg");
          }}
          onClick={() => { setBack(value => !value); setFeedback(""); }}>
          <button type="button" className="flip-control" aria-label={back ? "Flip pass to front" : "Flip pass to back"}
            aria-describedby="pass-description" />
          <span className="pass-foil">
            <span className="pass-rotor" data-back={back}>
              <PassFront profile={profile} homepage={homepage} preview={preview} />
              <span className="pass-card pass-back" inert={!back} data-dense={passContent.tools.join("").length>28 || passContent.focus.length>36}>
                <span className="pass-slot" />
                <span className="pass-identity"><span className="pass-brand" />{ridge}<span>{passContent.year}</span></span>
                <span className="pass-edition" aria-hidden="true">Backstage</span>
                <span className="pass-focus">{passContent.focus}</span>
                <span className="pass-tools" aria-label="Core stack" role="list">
                  {passContent.tools.map(tool => <span role="listitem" key={tool}>{tool}</span>)}
                </span>
                {contactEmail ? (feedback === contactEmail ? (
                  <input className="pass-copy" aria-label="Copy manually" readOnly value={contactEmail}
                    onFocus={event => event.target.select()}
                    onClick={event => { event.stopPropagation(); event.currentTarget.select(); }} />
                ) : <button className="pass-copy" type="button" aria-live="polite"
                  onClick={event => { event.stopPropagation(); void copyEmail(); }}>
                  {feedback || "Copy Email"}
                  <svg viewBox="0 0 24 24" width="1.2em" height="1.2em" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <rect x="8" y="8" width="13" height="13" rx="2" /><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2" />
                  </svg>
                </button>) : <a href={profile.linkedIn} className="pass-copy" onClick={event=>event.stopPropagation()}>LinkedIn <span aria-hidden="true">↗</span></a>}
                <span className="pass-stub">No. {passContent.serial}<span className="pass-barcode" /><span>Flip ↻</span></span>
              </span>
              <span className="pass-edge pass-edge-left" />
              <span className="pass-edge pass-edge-right" />
            </span>
          </span>
        </div>
        <span className="sr-only" id="pass-description" aria-live="polite">
          {back ? [passContent.focus, passContent.tools.join(", "), passContent.year].join(". ")
            : [passContent.name, passContent.role, profile.location, profile.availability, homepage.passTitle].join(". ")}
        </span>
      </div>
    </div>
  );
}
