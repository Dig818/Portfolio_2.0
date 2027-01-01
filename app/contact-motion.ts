"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const enabled = "(prefers-reduced-motion: no-preference)";
const hire = {
  start: "top 98%", end: "bottom 8%", scrub: .9,
  lock: .42, exit: .68, ease: "power3.out",
  line: { yPercent: 40, stagger: .035, duration: .32 },
  period: { scale: 0, rotation: -90, transformOrigin: "center center", duration: .16 },
  detail: { y: 28, opacity: .15, duration: .24, stagger: .035 },
  ticket: { y: 72, rotation: 2.8, scale: .94, opacity: .55, transformOrigin: "top center" },
  stamp: { y: -8, scale: .96, duration: .21 },
  tear: { scaleX: 0, transformOrigin: "left center", duration: .24 },
  submit: { y: 14, duration: .18 },
  at: { period: .24, detail: .1, stamp: .11, tear: .16, submit: .24 },
  drift: { title: -36, ticket: -14, ease: "sine.inOut" },
};
const momo = {
  start: "top 95%", end: "top 55%", scrub: .8, ease: "power2.out",
  icon: { y: 22, scale: .9 }, text: { y: 20, opacity: .2 }, link: { x: 20 },
  arrow: { x: 4, y: -4, duration: .32, ease: "power4.out" },
};
const curtain = {
  start: "bottom bottom", scrub: .9, ease: "none",
  rows: { y: 28, opacity: .25 }, brand: { yPercent: 24, scale: .94, opacity: .35 },
};

function ticketMotion(section: HTMLElement) {
  const approach = gsap.timeline({ defaults: { ease: hire.ease } })
    .from(".closing-rule", { ...hire.tear }, 0)
    .from(".invitation-line", { ...hire.line }, 0)
    .from(".period", { ...hire.period }, hire.at.period)
    .from(".invitation-detail", { ...hire.detail }, hire.at.detail)
    .from(".brief", { ...hire.ticket, duration: hire.lock }, 0)
    .from(".brief-head", { ...hire.stamp }, hire.at.stamp)
    .from(".brief-rule", { ...hire.tear }, hire.at.tear)
    .from(".brief-stub button", { ...hire.submit }, hire.at.submit);
  const drift = { duration: 1 - hire.exit, ease: hire.drift.ease };
  const animation = gsap.timeline({ paused: true })
    .add(approach, 0)
    .to(".invitation h3", { ...drift, y: hire.drift.title }, hire.exit)
    .to(".brief", { ...drift, y: hire.drift.ticket }, hire.exit);

  let anchor = 0;
  return ScrollTrigger.create({
    trigger: section, animation, start: hire.start, end: hire.end, scrub: hire.scrub, refreshPriority: -1,
    onRefresh(self) {
      // A stacked form can reach the nav anchor before 42%. Extend the flat hold, not the scroll distance.
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
      anchor = section.getBoundingClientRect().top + scrollY - margin;
      const progress = (anchor - self.start) / (self.end - self.start);
      approach.duration(Math.min(hire.lock, progress));
    },
    onUpdate(self) {
      if (location.hash === "#contact" && Math.abs(scrollY - anchor) < 1) {
        self.getTween()?.progress(1);
      }
    },
  });
}

function supportMotion(bridge: HTMLElement) {
  const link = bridge.querySelector("a")!;
  const timeline = gsap.timeline({
    defaults: { ease: momo.ease },
    scrollTrigger: { trigger: bridge, start: momo.start, end: momo.end, scrub: momo.scrub, refreshPriority: -1 },
  })
    .from(bridge.querySelector("svg"), { ...momo.icon }, 0)
    .from(bridge.querySelectorAll("h3, p"), { ...momo.text }, 0)
    .from(link, { ...momo.link }, 0);
  const arrow = gsap.to(link.querySelector("span"), { ...momo.arrow, paused: true });
  const lift = () => arrow.play();
  const rest = () => arrow.reverse();
  link.addEventListener("pointerenter", lift);
  link.addEventListener("pointerleave", rest);
  link.addEventListener("focus", lift);
  link.addEventListener("blur", rest);
  return {
    trigger: timeline.scrollTrigger!,
    dispose() {
      link.removeEventListener("pointerenter", lift);
      link.removeEventListener("pointerleave", rest);
      link.removeEventListener("focus", lift);
      link.removeEventListener("blur", rest);
    },
  };
}

export function useContactMotion(showSupport: boolean) {
  const contact = useRef<HTMLDivElement>(null);
  const support = useRef<HTMLElement>(null);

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
      const ticket = ticketMotion(section);
      const bridge = support.current && supportMotion(support.current);
      const observer = new ResizeObserver(() => {
        ticket.refresh();
        bridge?.trigger.refresh();
      });
      observer.observe(section.closest("section")!);
      return () => {
        observer.disconnect();
        bridge?.dispose();
      };
    }, section);
    return () => {
      if (landing !== undefined) cancelAnimationFrame(landing);
      media.revert();
    };
  }, { scope: contact, dependencies: [showSupport], revertOnUpdate: true });

  return { contact, support };
}

export function useFooterMotion() {
  const footer = useRef<HTMLElement>(null);
  useGSAP(() => {
    const end = footer.current!;
    const sheet = end.previousElementSibling as HTMLElement;
    const media = gsap.matchMedia();
    media.add(enabled, () => {
      function fit() {
        const header = document.querySelector(".top-bar")?.clientHeight ?? 0;
        end.toggleAttribute("data-fits", end.offsetHeight + header <= innerHeight);
      }
      // The moving sheet edge is in document flow even while the footer is sticky.
      const reveal = gsap.timeline({
        defaults: { ease: curtain.ease },
        scrollTrigger: {
          trigger: sheet, start: curtain.start, end: () => "+=" + end.offsetHeight,
          scrub: curtain.scrub, refreshPriority: -1, onRefresh: fit,
        },
      }).from(".footer-index", { ...curtain.rows }, 0)
        .from(".footer-brand", { ...curtain.brand }, 0);

      // Tabbing into a covered link must uncover it, even if sticky positioning
      // makes it appear to the browser to be inside the viewport.
      function uncover(event: FocusEvent) {
        if (event.target instanceof Element && event.target.matches(":focus-visible")
          && event.target.getBoundingClientRect().top < sheet.getBoundingClientRect().bottom) {
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
          reveal.scrollTrigger?.update();
          reveal.scrollTrigger?.getTween()?.progress(1);
        }
      }
      end.addEventListener("focusin", uncover);
      const observer = new ResizeObserver(() => reveal.scrollTrigger?.refresh());
      observer.observe(sheet);
      observer.observe(end);
      return () => {
        observer.disconnect();
        end.removeEventListener("focusin", uncover);
        end.removeAttribute("data-fits");
      };
    }, end);
    return () => media.revert();
  }, { scope: footer });
  return footer;
}
