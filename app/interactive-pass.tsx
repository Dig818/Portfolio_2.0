"use client";

import { useEffect, useRef, useState } from "react";
import { contactEmail } from "./contact";
import { suspendPass } from "./pass-motion";

// Serializable content boundary for the future published CMS record.
export const passContent = {
  name: "Digdarshan Khadka",
  role: "UI/UX & Frontend Developer",
  focus: "Design Systems • Motion • Frontend",
  tools: ["Figma", "Next.js", "GSAP", "Tailwind"],
  year: 2026,
  location: "KTM • NP",
  availability: "Open for work",
  serial: "002",
};

export function InteractivePass() {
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
                <span className="pass-identity"><span className="pass-brand" />All Access</span>
                <span className="pass-portrait" />
                <span className="pass-name">{passContent.name}</span>
                <span className="pass-role">{passContent.role}</span>
                <span className="pass-meta">{passContent.location}<span>{passContent.availability}</span></span>
                <span className="pass-stub"><span className="pass-barcode" />No. {passContent.serial}</span>
              </span>
              <span className="pass-card pass-back" inert={!back}>
                <span className="pass-slot" />
                <span className="pass-identity"><span className="pass-brand" />{passContent.year}</span>
                <strong>Focus</strong>{passContent.focus}
                <strong>Core stack</strong>
                <span className="pass-tags">{passContent.tools.map(tool => <span key={tool}>{tool}</span>)}</span>
                {feedback === contactEmail ? (
                  <input className="pass-copy" aria-label="Copy manually" readOnly value={contactEmail}
                    onFocus={event => event.target.select()}
                    onClick={event => { event.stopPropagation(); event.currentTarget.select(); }} />
                ) : <button className="pass-copy" type="button" aria-live="polite"
                  onClick={event => { event.stopPropagation(); void copyEmail(); }}>
                  {feedback || "Copy Email"}
                </button>}
                <span className="pass-stub">No. {passContent.serial}<span>Flip ↻</span></span>
              </span>
              <span className="pass-edge pass-edge-left" />
              <span className="pass-edge pass-edge-right" />
            </span>
          </span>
        </div>
        <span className="sr-only" id="pass-description" aria-live="polite">
          {back ? [passContent.focus, passContent.tools.join(", "), passContent.year].join(". ")
            : [passContent.name, passContent.role, "Kathmandu, Nepal", passContent.availability, "All access"].join(". ")}
        </span>
      </div>
    </div>
  );
}
