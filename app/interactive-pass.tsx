"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Site } from "./site/model";
import { profileURL } from "./site/paths";
import { suspendPass } from "./pass-motion";

export function InteractivePass({site:{profile,homepage},preview}:{site:Site;preview:boolean}) {
  const contactEmail = profile.email;
  const passContent = {
    ...homepage, name:profile.first+" "+profile.last, role:homepage.passRole || profile.role,
    location:profile.locationCode, availability:profile.availability,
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
              <span className="pass-card pass-front" aria-hidden="true">
                <span className="pass-slot" />
                <span className="pass-identity"><span className="pass-brand" />{homepage.passTitle}</span>
                <span className="pass-portrait">{profile.portrait && <Image alt="" unoptimized width={540} height={190} src={profileURL(profile.portrait,preview)} />}</span>
                <span className="pass-name" style={{fontSize:Math.min(10.6,180/passContent.name.length)+"cqw"}}>{passContent.name}</span>
                <span className="pass-role" style={{fontSize:Math.min(5.6,145/passContent.role.length)+"cqw"}}>{passContent.role}</span>
                <span className="pass-meta">{passContent.location}{passContent.availability && <span className="booking">{passContent.availability}</span>}</span>
                <span className="pass-stub"><span className="pass-barcode" />No. {passContent.serial}</span>
              </span>
              <span className="pass-card pass-back" inert={!back}>
                <span className="pass-slot" />
                <span className="pass-identity"><span className="pass-brand" />{passContent.year}</span>
                <strong>Focus</strong>{passContent.focus}
                <strong>Core stack</strong>
                <span className="pass-tags">{passContent.tools.map(tool => <span key={tool}>{tool}</span>)}</span>
                {contactEmail && (feedback === contactEmail ? (
                  <input className="pass-copy" aria-label="Copy manually" readOnly value={contactEmail}
                    onFocus={event => event.target.select()}
                    onClick={event => { event.stopPropagation(); event.currentTarget.select(); }} />
                ) : <button className="pass-copy" type="button" aria-live="polite"
                  onClick={event => { event.stopPropagation(); void copyEmail(); }}>
                  {feedback || "Copy Email"}
                </button>)}
                <span className="pass-stub">No. {passContent.serial}<span>Flip ↻</span></span>
              </span>
              <span className="pass-edge pass-edge-left" />
              <span className="pass-edge pass-edge-right" />
            </span>
          </span>
        </div>
        <span className="sr-only" id="pass-description" aria-live="polite">
          {back ? [passContent.focus, passContent.tools.join(", "), passContent.year].join(". ")
            : [passContent.name, passContent.role, profile.location, passContent.availability, homepage.passTitle].join(". ")}
        </span>
      </div>
    </div>
  );
}
