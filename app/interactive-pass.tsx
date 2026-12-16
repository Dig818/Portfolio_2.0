"use client";

import { useEffect, useRef, useState } from "react";
import { suspendPass } from "./pass-motion";

// Serializable content boundary for the future published CMS record.
export const passContent = {
  name: "Digdarshan Khadka",
  role: "UI/UX Designer & Web Developer",
  location: "Kathmandu, Nepal",
  tools: ["Figma", "React", "Next.js", "Tailwind CSS"],
  availability: ["Open to job opportunities", "Available for freelance projects"],
};

function TicketStub() {
  return (
    <span className="pass-stub">
      <span className="pass-barcode" />
      <span className="pass-flip">Flip ↻</span>
    </span>
  );
}

export function InteractivePass() {
  const assembly = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  const [back, setBack] = useState(false);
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
        <button type="button" className="pass-perspective" ref={card}
          aria-label={back ? "Flip pass to front" : "Flip pass to back"}
          aria-describedby="pass-description" onClick={() => setBack(value => !value)}>
          <span className="pass-rotor" data-back={back} aria-hidden="true">
            <span className="pass-card pass-front">
              <span className="pass-slot" />
              <span className="pass-identity">
                <span className="pass-brand" /><span className="pass-portrait" />
              </span>
              <span className="pass-name">{passContent.name}</span>
              <span className="pass-role">{passContent.role}</span>
              <TicketStub />
            </span>
            <span className="pass-card pass-back">
              <span className="pass-slot" />
              Based in<strong>{passContent.location}</strong>
              <span className="pass-back-tools"><b>Technology stack</b>{passContent.tools.join(" · ")}</span>
              <span className="pass-availability">{passContent.availability.map(line => <span key={line}>{line}</span>)}</span>
              <span className="pass-contact">Get in Touch</span>
              <TicketStub />
            </span>
            <span className="pass-edge pass-edge-left" />
            <span className="pass-edge pass-edge-right" />
          </span>
        </button>
        <span className="sr-only" id="pass-description" aria-live="polite">
          {back ? [passContent.location, passContent.tools.join(", "), ...passContent.availability].join(". ")
            : passContent.name + ", " + passContent.role}
        </span>
      </div>
    </div>
  );
}
