"use client";

import { useEffect, useRef, useState } from "react";
import { useContactMotion, useFooterMotion } from "./contact-motion";
import { momoDefaults, type Profile, type Site } from "./site/model";
import { profileURL } from "./site/paths";
import { ContactForm } from "./contact-form";
import "./contact-footer.css";

function LocalTime({profile}:{profile:Profile}) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {timeZone:profile.zone, timeStyle:"medium"});
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [profile.zone]);
  return <div className="footer-time">
    <span>{profile.location}</span>
    <time>{time}</time>
  </div>;
}

function MomoPrint() {
  return <svg viewBox="0 0 120 96" fill="none" stroke="currentColor" strokeWidth="3"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M41 25c-8-8 7-11 1-18M60 21c-7-8 8-12 2-19M79 25c-7-7 7-12 2-18"/>
    <path d="M14 66c0-17 24-22 36-34 5-5 15-5 20 0 12 12 36 17 36 34 0 27-92 27-92 0Z"/>
    <path d="M49 34c-3 15-29 20-24 39m28-40c0 16-23 25-12 47m16-47c5 14-12 26 2 49m3-49c1 14 21 26 13 47m-9-47c5 16 33 23 25 42M9 78c17 21 85 21 102 0"/>
  </svg>;
}

type Props = {site:Site; preview:boolean};

export function ContactFooter({site:{profile,homepage},preview}:Props) {
  const [status, setStatus] = useState("");
  const momo = homepage.momo ?? momoDefaults;
  const { contact, support } = useContactMotion(momo.visible);
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  async function copy() {
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("Copied ✓");
      copyTimer.current = window.setTimeout(() => setStatus(""), 1800);
    } catch {
      setStatus("Select the address to copy manually.");
    }
  }

  return <div className="closing">
    <div id="contact" className="hire-layout" ref={contact} tabIndex={-1}>
      <span aria-hidden className="closing-rule" />
      <div className="invitation">
        <h3 aria-label={homepage.contactFirst+" "+homepage.contactLast+"."}>
          <span className="line-mask"><span className="invitation-line">{homepage.contactFirst}</span></span>
          <span className="line-mask"><span className="invitation-line">{homepage.contactLast}<span className="period">.</span></span></span>
        </h3>
        <p className="invitation-detail">{homepage.message}</p>
        <div className="invitation-detail direct-links">
          {profile.email && <a href={`mailto:${profile.email}?subject=Project%20inquiry`}>{homepage.emailLabel} ↗</a>}
          {profile.linkedIn && <a href={profile.linkedIn}>{homepage.linkedInLabel} ↗</a>}
          {profile.cv && <a download href={profileURL(profile.cv,preview)}>{homepage.cvLabel} ↓</a>}
        </div>
        {profile.email && <div className="invitation-detail copy-row">
          <span>{profile.email}</span>
          <button type="button" onClick={copy} aria-label="Copy email"><output>{status || "Copy email ⧉"}</output></button>
        </div>}
      </div>
      <ContactForm preview={preview} />
    </div>
    {momo.visible && <aside className="momo" ref={support}>
      <span aria-hidden className="closing-rule" />
      <MomoPrint />
      <div><h3>{momo.heading}</h3><p>{momo.message}</p></div>
      <a href={momo.url} target="_blank" rel="noopener noreferrer">{momo.label} <span aria-hidden>↗</span></a>
    </aside>}
  </div>;
}

export function SiteFooter({site:{profile,homepage},hasWork}:{site:Site; hasWork:boolean}) {
  const footer = useFooterMotion();
  const momo = homepage.momo ?? momoDefaults;
  const name = profile.first + " " + profile.last;
  return <footer ref={footer} className="closing curtain">
    <div className="footer-index">
      <nav aria-label="Footer">
        <span>Explore</span>
        {hasWork && <a href="#work">Work</a>}
        <a href="#craft">Craft</a>
        <a href="#about">About</a>
        <a href="#contact">Hire Me</a>
      </nav>
      <div>
        <span>Connect</span>
        {profile.email && <a href={"mailto:"+profile.email}>Email ↗</a>}
        {profile.linkedIn && <a href={profile.linkedIn}>LinkedIn ↗</a>}
        {momo.visible && <a href={momo.url} target="_blank" rel="noopener noreferrer">{momo.label} ↗</a>}
      </div>
      <LocalTime profile={profile} />
      <a href="#intro" className="return-top">Back to top ↑</a>
    </div>
    <div className="brand-mask" aria-hidden="true">
      <svg className="footer-brand" viewBox="0 0 800 96" fill="currentColor">
        <text x="-2" y="90" textLength="804" lengthAdjust="spacingAndGlyphs">{name.toUpperCase()}</text>
      </svg>
    </div>
    <small>© {new Date().getFullYear()} {name}</small>
  </footer>;
}
