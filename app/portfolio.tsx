"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { themes } from "./themes";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const profile = {
  intro: "I’m Digdarshan, a UI/UX designer and web developer based in Kathmandu, Nepal.",
  story: "I like working on the part of a design you can’t see in a still frame. Take the pass above. I drew the notch in the K, then worked out how the ticket should turn when you pull it by one corner.",
  qualification: "Bachelor of Information Technology",
  college: "Texas College of Management & IT",
  email: "digdarshankhadka4321@gmail.com",
};

const files = [
  { title: "Portfolio V2", category: "Design & development", summary: "One site for my design and development work.", note: "The desktop navigation becomes a full-screen menu on a phone. Both use the same section links and color settings." },
  { title: "Backstage pass", category: "Interaction study", summary: "A draggable ID card with a physical flip.", note: "Grab a corner to lift the pass, then let go. The strap bends under the weight of the ticket. Tap it or use Enter to read the reverse." },
  { title: "Five palettes", category: "Design system study", summary: "One identity across five color themes.", note: "Each palette pairs a ticket color with a contrasting ink. Change the theme in the navigation to see both sides of the ticket update." },
];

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

const statement = "I design interfaces that look sharp in a still frame, and build the motion that makes them feel alive.";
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
    <div className="bio">
      <h2>Behind the screen</h2>
      <div><p>{profile.intro}</p><p>{profile.story}</p>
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
  const [open, setOpen] = useState<number | null>(null);
  useGSAP(() => {
    const select = gsap.utils.selector(root);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
      const [manifesto] = select(".statement");
      gsap.fromTo(select(".statement span"), {opacity: .15}, {
        opacity: 1, stagger: .12, duration: .28, ease: "power4.out",
        scrollTrigger: {trigger: manifesto, pin: true, scrub: 1, start: "top top", end: "+=120%"},
      });

      const [stage] = select(".gallery");
      const [track] = select(".reel");
      const cards = select(".study");
      const distance = () => cards[cards.length - 1].offsetLeft - cards[0].offsetLeft;
      const slide = gsap.to(track, {
        x: () => -distance(), ease: "none",
        scrollTrigger: {trigger: stage, pin: true, start: "top top", scrub: 1,
          end: () => "+=" + distance(), invalidateOnRefresh: true},
      });
      function followFocus(event: Event) {
        const index = cards.findIndex(card => card === event.target);
        const trigger = slide.scrollTrigger;
        if (index < 0 || !trigger || !(event.target as Element).matches(":focus-visible")) return;
        const fraction = index / (cards.length - 1);
        window.scrollTo(0, trigger.start + fraction * (trigger.end - trigger.start));
        slide.progress(fraction);
      }
      track.addEventListener("focusin", followFocus);
      const frames = select(".craft-frame");
      select(".discipline").forEach((item, i) => {
        if (!i) return;
        gsap.timeline({scrollTrigger: {trigger: item, start: "top 70%", end: "top 46%", scrub: 1}})
          .to(frames[i-1], {opacity: 0, y: -20, ease: "none"}, 0)
          .fromTo(frames[i], {opacity: 0, y: 20}, {opacity: 1, y: 0, ease: "power4.out"}, 0);
      });
      gsap.from(select(".bio, footer h3"), {y: 32, opacity: 0, stagger: .12, ease: "power4.out",
        scrollTrigger: {trigger: select("#contact")[0], start: "top 85%"}});
      return () => track.removeEventListener("focusin", followFocus);
    });
    return () => media.revert();
  }, {scope: root});

  return <div ref={root} className="portfolio">
    <section id="manifesto" tabIndex={-1}>
      <div className="statement chapter"><p className="eyebrow">Manifesto</p>
        <h2>{statement.split(" ").map((word,i) => <span key={i}>{word} </span>)}</h2>
      </div>
    </section>
    <section id="work" tabIndex={-1}>
      <div className="gallery chapter"><h2>Selected Work</h2>
        <div className="reel">{files.map((file,i) =>
          <button className="study" key={file.title} aria-expanded={open === i}
            onClick={() => setOpen(open === i ? null : i)}>
            <span className="art" aria-hidden="true">
              {i === 0 && <><span className="work-mark" /><span className="version">V.02</span></>}
              {i === 1 && <span className="ticket">Digdarshan<br />Khadka<span className="pass-barcode" /></span>}
              {i === 2 && themes.map(t => <span key={t.id} className="sample" data-theme={t.id}>Aa</span>)}
              <span className="peek">{file.note}</span>
            </span>
            <span className="caption"><span className="eyebrow">0{i+1} / 03</span>
              <span>{file.title}</span><span>{file.category}</span><span>{open === i ? "−" : "+"}</span>
            </span>
            <span className="sr-only">{file.summary} {open === i && file.note}</span>
          </button>)}</div>
      </div>
    </section>
    <section id="craft" tabIndex={-1} className="chapter">
      <h2>Craft & Stack</h2>
      <div className="craft-grid"><div>{disciplines.map(([name, description,, tags]) =>
        <div className="discipline" key={name}><h3>{name}</h3><p>{description}</p><small>{tags}</small></div>)}</div>
        <div className="frames" aria-hidden="true">{disciplines.map(([name,, glyph, tags]) =>
          <div key={name} className="craft-frame"><span>{glyph}</span>{tags}</div>)}</div>
      </div>
      {children}
    </section>
    <Contact />
  </div>;
}
