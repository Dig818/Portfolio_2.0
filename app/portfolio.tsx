"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile as profileDefaults } from "./content";
import type { Site } from "./site/model";
import { profileURL } from "./site/paths";

type PageProps = { site:Site; preview:boolean };
import { TransitionStage, useSectionTransition } from "./section-transition";
import type { Project } from "./projects/data";
import { Certificate } from "./certificate";
import { ContactFooter } from "./contact-footer";
import { Work, animateWork } from "./work";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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

function Contact({site,preview}:PageProps) {
  const {profile,homepage:h,credentials} = site;
  // Profiles saved with the original starter copy retain it after a default changes.
  const intro = profile.intro === "I’m Digdarshan, a UI/UX designer and web developer based in Kathmandu, Nepal."
    ? profileDefaults.intro : profile.intro;
  return <section id="about" className="chapter">
    <TransitionStage variant="T3" />
    <div className="bio" data-arrival="">
      <div>
        <h2>{h.aboutTitle}</h2>
        {profile.portrait && <Image className="bio-portrait" unoptimized width={360} height={450}
          src={profileURL(profile.portrait,preview)} alt={`${profile.first} ${profile.last}`} />}
      </div>
      <div><p data-follow="">{intro}</p>{profile.story && <p data-follow="">{profile.story}</p>}
        {!!credentials.entries.length && <details open={preview}><summary>Education & certificates</summary>
          {(["education","certificate"] as const).map(kind=>{
            const rows=credentials.entries.filter(row=>row.kind===kind);
            return rows.length>0 && <div className="credentials" key={kind}>
              <h3>{kind==="education"?"Education":"Certificates"}</h3>
              {rows.map((row,index)=>kind==="certificate" && row.document
                ? <Certificate key={row.document+row.id} row={row} index={index} preview={preview} />
                : <article key={row.id}>
                <h4>{row.title}</h4><span>{row.issuer}</span>
                {row.date && <time dateTime={row.date}> · {row.date}</time>}
                <div>{row.url && <a href={row.url}>Verify <span className="link-arrow" aria-hidden="true">↗</span></a>}
                  {row.document && <a download href={profileURL(row.document,preview)}>Download PDF ↓</a>}</div>
              </article>)}
            </div>;
          })}
        </details>}
      </div>
    </div>
    <ContactFooter site={site} preview={preview} />
  </section>;
}

export function Portfolio({ children, projects,site,preview }: PageProps & { children: ReactNode; projects: Project[] }) {
  const {statement,disciplines,craftTitle}=site.homepage;
  const root = useRef<HTMLDivElement>(null);
  // Register the upstream pin before measuring Work and Craft.
  useSectionTransition({from: ".statement h2", to: "#work", variant: "T4"});
  useGSAP(() => {
    const select = gsap.utils.selector(root);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
      const cleanUpWork = animateWork(root.current!);
      const frames = select(".craft-frame");
      select(".discipline").forEach((item, i) => {
        if (!i) return;
        gsap.timeline({scrollTrigger: {trigger: item, start: "top 70%", end: "top 46%", scrub: 1}})
          .to(frames[i-1], {opacity: 0, y: -20, ease: "none"}, 0)
          .fromTo(frames[i], {opacity: 0, y: 20}, {opacity: 1, y: 0, ease: "power4.out"}, 0);
      });
      return cleanUpWork;
    });
    return () => media.revert();
  }, {scope: root});

  useSectionTransition({from: ".hero-role", to: "#manifesto", variant: "T1"});
  useSectionTransition({from: ".work-sheet", to: "#craft", variant: "T6"});
  useSectionTransition({from: ".tool-window", to: "#about", variant: "T3"});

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
    {projects.length > 0 && <Work projects={projects} />}
    <section id="craft" tabIndex={-1} className="chapter">
      <TransitionStage variant="T6" />
      <h2 tabIndex={-1} data-arrival="">{craftTitle}</h2>
      <div className="craft-grid"><div>{disciplines.map(({name, description, tags},i) =>
        <div className="discipline" data-follow="" key={i}><h3>{name}</h3><p>{description}</p><small>{tags}</small></div>)}</div>
        <div className="frames" aria-hidden="true">{disciplines.map(({glyph, tags},i) =>
          <div key={i} className="craft-frame"><span>{glyph}</span>{tags}</div>)}</div>
      </div>
      {children}
    </section>
    <Contact site={site} preview={preview} />
  </div>;
}
