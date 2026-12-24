"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contactEmail } from "./contact";
import { TransitionStage, useSectionTransition } from "./section-transition";
import { Work, animateWork } from "./work";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const profile = {
  intro: "I’m Digdarshan, a UI/UX designer and web developer based in Kathmandu, Nepal.",
  story: "I like working on the part of a design you can’t see in a still frame. Take the pass above. I drew the notch in the K, then worked out how the ticket should turn when you pull it by one corner.",
  qualification: "Bachelor of Information Technology",
  college: "Texas College of Management & IT",
  email: contactEmail,
};

export function ToolStrip({ tools }: { tools: { name: string; path: string }[] }) {
  return <div className="tools-strip" role="region" aria-label="Tools and technologies" tabIndex={0}>
    <div className="tool-window"><div className="tool-track">
      {[0, 1].map(n => <ul key={n} aria-hidden={n === 1}>
        {tools.map(({ name, path }) => <li key={name}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d={path} /></svg>
          {name}
        </li>)}
      </ul>)}
    </div></div>
  </div>;
}

const statement = "I design interfaces that look sharp in a still frame. Then I build the motion that makes them feel alive, from the first scroll to the way a button responds to a tap.";
const disciplines = [
  ["UI/UX Design", "I start with the reading order, then build the type scale and components around it.", "Aa", "Figma · Layout · Typography"],
  ["Motion & GSAP", "I tune the weight of a drag, the pause before a reveal and the way a card settles.", "↝", "GSAP · ScrollTrigger · Lenis"],
  ["Frontend Development", "I turn those components into responsive pages that work with touch, a keyboard and reduced motion.", "</>", "React · Next.js · TypeScript"],
];

function Contact() {
  const [time, setTime] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", timeStyle: "medium" });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("Email copied");
    } catch {
      setStatus("Select the address to copy it manually.");
    }
  }
  return <section id="contact" tabIndex={-1} className="chapter">
    <TransitionStage variant="T3" />
    <div className="bio" data-arrival="">
      <h2>Behind the screen</h2>
      <div><p data-follow="">{profile.intro}</p><p data-follow="">{profile.story}</p>
        <details><summary>Education & certificates</summary>
          <p>{profile.qualification}<br />{profile.college}</p>
          <p>Certificates coming soon.</p>
        </details>
      </div>
    </div>
    <footer>
      <h3>Let’s build<br />something<span>.</span></h3>
      {profile.email && <div className="email"><a href={"mailto:" + profile.email}>{profile.email}</a>
        <button onClick={copy}>Copy email ⧉</button><output>{status}</output></div>}
      <div className="foot-line"><span>Kathmandu, Nepal · <time>{time}</time></span>
        <a href="https://www.linkedin.com/in/digdarshan-khadka/">LinkedIn ↗</a><a href="#intro">Back to top ↑</a>
      </div>
    </footer>
  </section>;
}

export function Portfolio({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const select = gsap.utils.selector(root);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
      const [manifesto] = select(".statement");
      const letters = select(".statement h2 span");
      gsap.set(letters, { opacity: .15 });
      gsap.to(letters, {
        // Overlap 24 letters so the leading edge fades in gradually.
        opacity: 1, stagger: .04, duration: .96, ease: "sine.inOut",
        scrollTrigger: {trigger: manifesto, pin: true, scrub: 1, start: "top top", end: "+=245%"},
      });

      const cleanUpWork = animateWork(root.current!);
      const frames = select(".craft-frame");
      select(".discipline").forEach((item, i) => {
        if (!i) return;
        gsap.timeline({scrollTrigger: {trigger: item, start: "top 70%", end: "top 46%", scrub: 1}})
          .to(frames[i-1], {opacity: 0, y: -20, ease: "none"}, 0)
          .fromTo(frames[i], {opacity: 0, y: 20}, {opacity: 1, y: 0, ease: "power4.out"}, 0);
      });
      gsap.from(select("footer h3"), {y: 32, opacity: 0, stagger: .12, ease: "power4.out",
        scrollTrigger: {trigger: select("#contact")[0], start: "top 85%"}});
      return cleanUpWork;
    });
    return () => media.revert();
  }, {scope: root});

  useSectionTransition({from: ".hero-location", to: "#manifesto", variant: "T1"});
  useSectionTransition({from: ".statement h2", to: "#work", variant: "T4"});
  useSectionTransition({from: ".work-sheet", to: "#craft", variant: "T6"});
  useSectionTransition({from: ".tool-window", to: "#contact", variant: "T3"});

  return <div ref={root} className="portfolio">
    <section id="manifesto" tabIndex={-1}>
      <TransitionStage variant="T1" />
      <div className="statement chapter">
        <h2 data-arrival="" aria-label={statement}>
          {Array.from(statement, (letter, i) =>
            letter === " " ? " " : <span aria-hidden="true" key={i}>{letter}</span>
          )}
        </h2>
      </div>
    </section>
    <Work />
    <section id="craft" tabIndex={-1} className="chapter">
      <TransitionStage variant="T6" />
      <h2 data-arrival="">Craft & Stack</h2>
      <div className="craft-grid"><div>{disciplines.map(([name, description,, tags]) =>
        <div className="discipline" data-follow="" key={name}><h3>{name}</h3><p>{description}</p><small>{tags}</small></div>)}</div>
        <div className="frames" aria-hidden="true">{disciplines.map(([name,, glyph, tags]) =>
          <div key={name} className="craft-frame"><span>{glyph}</span>{tags}</div>)}</div>
      </div>
      {children}
    </section>
    <Contact />
  </div>;
}
