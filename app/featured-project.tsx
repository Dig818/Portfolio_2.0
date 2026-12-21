"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { themes } from "./themes";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function ProjectPreview() {
  const [index, setIndex] = useState(0);
  const theme = themes[index];
  return (
    <button type="button" className="project-preview" data-theme={theme.id}
      aria-label={`Preview next palette. Currently ${theme.label}`}
      onClick={() => setIndex((index + 1) % themes.length)}>
      <span className="preview-art" aria-hidden="true">
        <span className="preview-mark" />
        <span className="preview-edition">V.02</span>
        <span className="preview-ticket">
          <span>DIGDARSHAN<br />KHADKA</span>
          <span className="pass-barcode" />
        </span>
      </span>
      <span className="preview-controls">
        <span aria-live="polite">{theme.label}</span>
        <span>Try next palette →</span>
      </span>
    </button>
  );
}

type Project = { title: string; category: string; summary: string };

export function FeaturedProject({ project }: { project: Project }) {
  const stage = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(false);

  // Measure the natural content, independent of ScrollTrigger's fixed pin dimensions.
  useEffect(() => {
    const frame = stage.current!;
    const content = frame.firstElementChild!;
    function measure() {
      const style = getComputedStyle(frame);
      const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      setFits(content.scrollHeight + padding <= window.innerHeight);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useGSAP(() => {
    const frame = stage.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        defaults: { duration: 1, ease: "none" },
        scrollTrigger: fits
          ? { trigger: frame, start: "top top", pin: true, scrub: 1, end: "+=1200" }
          : { trigger: frame, start: "top 85%", end: "top 15%", scrub: 1 },
      });
      timeline.fromTo(frame.querySelector(".project-preview"),
        { scale: 0.85, rotation: -3, borderRadius: "24px" },
        { scale: 1, rotation: 0, borderRadius: "12px" }, 0)
        .fromTo(frame.querySelector(".feature-specs"),
          { opacity: 0, y: 24 }, { opacity: 1, y: 0 }, 0);
    });
    return () => media.revert();
  }, { scope: stage, dependencies: [fits], revertOnUpdate: true });

  return (
    <section id="featured-project" className="panel" tabIndex={-1} aria-labelledby="feature-title">
      <div className="feature-stage panel" ref={stage}>
        <div className="spread feature">
          <div className="feature-head">
            <p className="kicker">Featured Project</p>
            <h2 id="feature-title">{project.title}</h2>
            <p>{project.category}</p>
            <p className="lead">{project.summary}</p>
          </div>
          <ProjectPreview />
          <div className="feature-body">
            <div className="feature-specs">
              <dl>
                <dt>Problem</dt><dd>How do I show interaction design on a portfolio page?</dd>
                <dt>My role</dt><dd>UI/UX design and web development</dd>
              </dl>
              <ul>
                <li>Interactive backstage pass</li>
                <li>Five color palettes</li>
                <li>Keyboard and reduced-motion support</li>
              </ul>
              <p>Figma · Next.js · TypeScript · CSS</p>
            </div>
            <a className="solid" href="#project-files">Explore files ↓</a>
          </div>
        </div>
      </div>
    </section>
  );
}
