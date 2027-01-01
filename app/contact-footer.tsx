"use client";

import { useEffect, useRef, useState } from "react";
import { useContactMotion, useFooterMotion } from "./contact-motion";
import { momoDefaults, type Profile, type Site } from "./site/model";
import { profileURL } from "./site/paths";
import { ContactForm } from "./contact-form";
import "./contact-footer.css";

function LocalTime({profile}:{profile:Profile}) {
  const [time, setTime] = useState("--:--:-- --");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-US", {
      timeZone: profile.zone, hour12: true, hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [profile.zone]);
  return <div className="footer-time">
    <span>{profile.location}</span>
    <time>{time.split(":").map((part, i) => <span key={i}>
      {i > 0 && <i>:</i>}{part}
    </span>)}</time>
  </div>;
}

function MomoPrint() {
  return <svg viewBox="0 0 120 96" fill="none" stroke="currentColor" strokeWidth="3"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g className="steam">
      <path d="M41 25c-8-8 7-11 1-18"/>
      <path d="M60 21c-7-8 8-12 2-19"/>
      <path d="M79 25c-7-7 7-12 2-18"/>
    </g>
    <path d="M14 66c0-17 24-22 36-34 5-5 15-5 20 0 12 12 36 17 36 34 0 27-92 27-92 0Z"/>
    <path d="M49 34c-3 15-29 20-24 39m28-40c0 16-23 25-12 47m16-47c5 14-12 26 2 49m3-49c1 14 21 26 13 47m-9-47c5 16 33 23 25 42M9 78c17 21 85 21 102 0"/>
  </svg>;
}

type Props = {site:Site; preview:boolean};

export function ContactFooter({site:{profile,homepage},preview}:Props) {
  const [status, setStatus] = useState("");
  const momo = homepage.momo ?? momoDefaults;
  const { contact, support } = useContactMotion(momo.visible);
  const address = useRef<HTMLSpanElement>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  async function copy() {
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("Copied");
      copyTimer.current = window.setTimeout(() => setStatus(""), 1800);
    } catch {
      const selection = window.getSelection();
      if (selection && address.current) {
        const range = document.createRange();
        range.selectNodeContents(address.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setStatus("Copy the selected address manually.");
    }
  }

  return <div className="closing">
    <div id="contact" className="hire-layout" ref={contact} tabIndex={-1}>
      <span aria-hidden className="closing-rule" />
      <div className="invitation">
        <h3 aria-label={homepage.contactFirst+" "+homepage.contactLast+"."}>
          <span className="line-mask"><span className="invitation-line">{homepage.contactFirst}</span></span>
          <span className="line-mask"><span className="invitation-line">{homepage.contactLast}<span className="period" aria-hidden="true"><span /></span></span></span>
        </h3>
        <p className="invitation-detail">{homepage.message}</p>
        <div className="invitation-detail direct-links">
          {profile.email && <div className="address-row">
            <button type="button" onClick={copy} aria-label={"Copy " + profile.email}>
              <span ref={address}>{profile.email}</span>
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                data-copied={status === "Copied"}>
                {status === "Copied" ? <path d="m3 10 5 5 9-10"/> :
                  <><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M4 13H3V3h10v1"/></>}
              </svg>
            </button>
            <output>{status}</output>
          </div>}
          {profile.linkedIn && <a href={profile.linkedIn}>{homepage.linkedInLabel} <span className="link-arrow" aria-hidden="true">↗</span></a>}
          {profile.cv && <a download href={profileURL(profile.cv,preview)}>{homepage.cvLabel} ↓</a>}
        </div>
      </div>
      <div className="ticket-dock">
        <div className="ticket-sleeve"><ContactForm preview={preview} /></div>
      </div>
    </div>
    {momo.visible && <aside className="momo" ref={support}>
      <div className="voucher-copy">
        <span>Support</span>
        <h3>{momo.heading}</h3>
        <p>{momo.message}</p>
      </div>
      <div className="voucher-stub">
        <MomoPrint />
        <a href={momo.url} target="_blank" rel="noopener noreferrer">{momo.label} <span className="link-arrow" aria-hidden="true">↗</span></a>
      </div>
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
        {profile.email && <a href={"mailto:"+profile.email}>Email <span className="link-arrow" aria-hidden="true">↗</span></a>}
        {profile.linkedIn && <a href={profile.linkedIn}>LinkedIn <span className="link-arrow" aria-hidden="true">↗</span></a>}
        {momo.visible && <a href={momo.url} target="_blank" rel="noopener noreferrer">{momo.label} <span className="link-arrow" aria-hidden="true">↗</span></a>}
      </div>
      <LocalTime profile={profile} />
      <a href="#intro" className="return-top">Back to top <span className="link-arrow up" aria-hidden="true">↑</span></a>
    </div>
    <div className="brand-mask" aria-hidden="true">
      <svg className="footer-brand" viewBox="0 0 800 96" fill="currentColor">
        <text x="-2" y="90" textLength="804" lengthAdjust="spacingAndGlyphs">{name.toUpperCase()}</text>
      </svg>
    </div>
    <small>© {new Date().getFullYear()} {name}</small>
  </footer>;
}
