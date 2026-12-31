"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const enabled = "(prefers-reduced-motion: no-preference)";
const reveal = { ease: "power3.out", duration: .62, opacity: 0, clearProps: "opacity,transform" };
const draw = { scaleX: 0, transformOrigin: "left center", duration: .72, ease: "power4.out", clearProps: "transform,transformOrigin" };
const hire = {
  start: "top 78%",
  line: { yPercent: 105, duration: .86, stagger: .07, ease: "power4.out", clearProps: "transform" },
  details: { ...reveal, y: 22, stagger: .06 },
  sheet: {
    from: { y: 32, opacity: 0, clipPath: "inset(6% 0% 0% 0%)" },
    to: { y: 0, opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: .86, ease: "power4.out",
      clearProps: "clipPath,transform,opacity" },
  },
  fields: { ...reveal, y: 14, stagger: .045 },
  at: { line: .06, details: .2, sheet: .12, rule: .32, fields: .24 },
};
const closing = {
  supportStart: "top 85%", footerStart: "top 88%",
  support: { ...reveal, y: 24 },
  arrow: { x: 4, y: -4, duration: .32, ease: "power4.out" },
  rows: { ...reveal, y: 20, stagger: .05 }, rowsAt: .08,
  brand: { yPercent: 22, scale: .96, opacity: .65, ease: "none" },
  curtain: { start: "top bottom", end: "bottom bottom", scrub: 1 },
};

function enter(trigger: HTMLElement, start: string, animation: gsap.core.Timeline) {
  return ScrollTrigger.create({ trigger, start, animation, once: true, refreshPriority: -1 });
}

export function useContactMotion(showSupport: boolean) {
  const contact = useRef<HTMLDivElement>(null);
  const support = useRef<HTMLElement>(null);
  const footer = useRef<HTMLElement>(null);

  useGSAP(() => {
    const section = contact.current!;
    // Native fragment navigation can precede the upstream pin spacers on a cold load.
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const initialLink = location.hash === "#contact" && navigation?.type === "navigate"
      && history.state?.projectReturn?.originTime !== performance.timeOrigin;
    const landing = initialLink ? requestAnimationFrame(() => {
      if (location.hash === "#contact") section.scrollIntoView({ block: "start", behavior: "instant" });
    }) : undefined;

    const media = gsap.matchMedia();
    media.add(enabled, () => {
      const timeline = gsap.timeline({ paused: true })
        .from(".closing-rule", { ...draw })
        .from(".invitation-line", { ...hire.line }, hire.at.line)
        .from(".invitation-detail", { ...hire.details }, hire.at.details)
        .fromTo(".brief", { ...hire.sheet.from }, { ...hire.sheet.to }, hire.at.sheet)
        .from(".brief-rule", { ...draw }, hire.at.rule)
        .from(".brief-topics, .brief-sender, .mode-stage, fieldset > .brief-field, .brief-stub button",
          { ...hire.fields }, hire.at.fields);
      const entrance = enter(section, hire.start, timeline);

      // A hash jump focuses the section itself. Only fast-forward for actual controls.
      function finish(event: FocusEvent) {
        if (event.target !== section && timeline.progress() < 1) timeline.progress(1);
      }
      section.addEventListener("focusin", finish);
      const observer = new ResizeObserver(() => {
        if (timeline.progress() === 0) entrance.refresh();
      });
      const bio = section.closest("section")?.querySelector(".bio");
      if (bio) observer.observe(bio);
      return () => {
        observer.disconnect();
        section.removeEventListener("focusin", finish);
      };
    }, section);
    return () => {
      if (landing !== undefined) cancelAnimationFrame(landing);
      media.revert();
    };
  }, { scope: contact });

  useGSAP(() => {
    const end = footer.current!;
    const bridge = support.current;
    const media = gsap.matchMedia();
    media.add(enabled, () => {
      const entrances = [enter(end, closing.footerStart, gsap.timeline({ paused: true })
        .from(".closing-rule", { ...draw })
        .from(".footer-index > *, small", { ...closing.rows }, closing.rowsAt))];
      const brand = gsap.from(".footer-brand", {
        ...closing.brand,
        scrollTrigger: { trigger: end, ...closing.curtain, refreshPriority: -1 },
      });
      const link = bridge?.querySelector("a");
      const arrow = link && gsap.to(link.querySelector("span"), { ...closing.arrow, paused: true });
      const lift = () => arrow?.play();
      const rest = () => arrow?.reverse();
      if (bridge) {
        entrances.push(enter(bridge, closing.supportStart, gsap.timeline({ paused: true })
          .from(bridge.querySelector(".closing-rule"), { ...draw })
          .from(bridge.querySelectorAll("svg, h3, p, a"), { ...closing.support }, 0)));
        link?.addEventListener("pointerenter", lift);
        link?.addEventListener("pointerleave", rest);
        link?.addEventListener("focus", lift);
        link?.addEventListener("blur", rest);
      }

      // Mode changes, receipts and the credentials drawer shift the footer independently of resize.
      const observer = new ResizeObserver(() => {
        for (const trigger of entrances) if (trigger.animation?.progress() === 0) trigger.refresh();
        brand.scrollTrigger?.refresh();
      });
      observer.observe(end.closest("section")!);
      return () => {
        observer.disconnect();
        link?.removeEventListener("pointerenter", lift);
        link?.removeEventListener("pointerleave", rest);
        link?.removeEventListener("focus", lift);
        link?.removeEventListener("blur", rest);
      };
    }, end);
    return () => media.revert();
  }, { scope: footer, dependencies: [showSupport], revertOnUpdate: true });

  return { contact, support, footer };
}
