"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const enabled = "(prefers-reduced-motion: no-preference)";
const hire = {
  start: "top 90%", end: "center 42%", scrub: .8, perspective: 1200,
  stacked: "(max-width: 58rem)",
  ticket: { rotationX: 22, rotationY: -10, rotation: 5.5, y: 110, scale: .88,
    opacity: .55, transformOrigin: "top center", duration: .93, ease: "sine.inOut" },
  stub: { y: 44, rotation: -3.5, opacity: .6, transformOrigin: "center top", duration: .2, ease: "power2.inOut" },
  tear: { scaleX: 0, transformOrigin: "left center", duration: .16 },
  scan: { start: .26, duration: .5, fade: .08, travel: "1.6rem" },
  title: [{ x: -28, y: 36 }, { x: 24, y: 52 }],
  period: { scale: 0, rotation: -90, transformOrigin: "center center", duration: .19 },
  detail: { y: 28, opacity: .15, duration: .45, stagger: .06 },
  at: { first: .06, second: .17, period: .68, detail: .32, stub: .8, tear: .84 },
  hover: { angle: 1.6, duration: .24, ease: "power3.out" },
  drift: { start: "center 25%", end: "bottom top", title: -36, ticket: -14, ease: "sine.inOut" },
};
const momo = {
  start: "top 92%", end: "top 58%", scrub: .8, ease: "power2.out",
  icon: { y: 22, scale: .9 }, text: { y: 20, opacity: .2 }, link: { x: 20 },
};
const curtain = {
  start: "bottom bottom", scrub: .9, ease: "none",
  rows: { y: 28, opacity: .25 }, brand: { yPercent: 24, scale: .94, opacity: .35 },
};

function ticketMotion(section: HTMLElement, stacked: boolean) {
  const dock = section.querySelector<HTMLElement>(".ticket-dock")!;
  const form = dock.querySelector("form")!;
  const lines = section.querySelectorAll(".invitation-line");
  const { scan, at, drift, hover } = hire;
  gsap.set(dock, { perspective: hire.perspective });
  // Keep the name and pass on the same beat. On phones the pass starts a screen below the name.
  const title = gsap.timeline({ defaults: { ease: "power2.out" } })
    .from(".closing-rule", { ...hire.tear }, 0)
    .from(lines[0], { ...hire.title[0] }, at.first)
    .from(lines[1], { ...hire.title[1] }, at.second)
    .from(".period", { ...hire.period }, at.period)
    .from(".invitation-detail", { ...hire.detail }, at.detail);
  const assembly = gsap.timeline({ defaults: { ease: "none" } })
    .from(form, { ...hire.ticket }, 0)
    .fromTo(".scan", { y: 0 }, { y: scan.travel, duration: scan.duration }, scan.start)
    .to(".scan", { opacity: 1, duration: scan.fade }, scan.start)
    .to(".scan", { opacity: 0, duration: scan.fade }, scan.start + scan.duration - scan.fade)
    .from(".brief-stub", { ...hire.stub }, at.stub)
    .from(".brief-rule", { ...hire.tear }, at.tear);
  const range = { start: hire.start, end: hire.end, scrub: hire.scrub, refreshPriority: -1 };
  const heading = ScrollTrigger.create({
    ...range, trigger: stacked ? ".invitation" : section,
    animation: gsap.timeline().add(title, 0).to({}, { duration: 1 }, 0),
  });
  // Preserve the full scrub window. For a jump, retime the assembly within that
  // window so a later resize or interrupted scrub cannot pull the stub off again.
  const travel = gsap.timeline().add(assembly, 0).to({}, { duration: 1 }, 0);
  let anchor = 0;
  let docked = false;
  function align(self: ScrollTrigger) {
    const distance = self.scroll() - anchor;
    if (Math.abs(distance) < 1 && location.hash === "#contact") {
      docked = true;
      self.getTween()?.progress(1);
      heading.getTween()?.progress(1);
      title.progress(1);
    }
    if (docked && distance >= -1) {
      const fraction = (anchor - self.start) / (self.end - self.start);
      assembly.duration(Math.max(.001, Math.min(1, fraction - .002)));
      assembly.progress(1);
    }
    if (docked && ((self.progress === 0 && distance < -1) || self.progress === 1)) {
      docked = false;
      assembly.duration(1);
    }
    if (assembly.progress() < 1) resetFoil();
  }

  const tilt = { duration: hover.duration, ease: hover.ease };
  const pitch = gsap.quickTo(".ticket-sleeve", "rotationX", tilt);
  const yaw = gsap.quickTo(".ticket-sleeve", "rotationY", tilt);
  function resetFoil() {
    if (!form.hasAttribute("data-foil")) return;
    form.removeAttribute("data-foil");
    pitch(0);
    yaw(0);
  }
  function shine(event: PointerEvent) {
    if (event.pointerType !== "mouse" || assembly.progress() < 1 || form.matches(":focus-within")) return;
    const rect = dock.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    form.setAttribute("data-foil", "");
    form.style.setProperty("--foil-x", x + "px");
    form.style.setProperty("--foil-y", y + "px");
    pitch((1 - 2 * y / rect.height) * hover.angle);
    yaw((2 * x / rect.width - 1) * hover.angle);
  }
  function focusForm() {
    // Flatten synchronously, even when tabbing during the pointer-leave tween.
    form.removeAttribute("data-foil");
    pitch(0);
    yaw(0);
    pitch.tween.progress(1);
    yaw.tween.progress(1);
    ticket.getTween()?.progress(1);
    docked = true;
    align(ticket);
    assembly.progress(1);
  }
  const ticket = ScrollTrigger.create({
    ...range, trigger: stacked ? dock : section, animation: travel,
    onRefresh(self) {
      anchor = section.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(section).scrollMarginTop);
      align(self);
    },
    onUpdate: align,
  });
  const exit = ScrollTrigger.create({
    trigger: section, start: drift.start, end: drift.end, scrub: hire.scrub, refreshPriority: -1,
    animation: gsap.timeline({ defaults: { ease: drift.ease } })
      .to(".invitation h3", { y: drift.title }, 0)
      .to(".ticket-sleeve", { y: drift.ticket }, 0),
  });
  dock.addEventListener("pointermove", shine);
  dock.addEventListener("pointerleave", resetFoil);
  form.addEventListener("focusin", focusForm);
  return {
    refresh() {
      heading.refresh();
      ticket.refresh();
      exit.refresh();
    },
    dispose() {
      dock.removeEventListener("pointermove", shine);
      dock.removeEventListener("pointerleave", resetFoil);
      form.removeEventListener("focusin", focusForm);
      form.removeAttribute("data-foil");
      form.style.removeProperty("--foil-x");
      form.style.removeProperty("--foil-y");
    },
  };
}

function supportMotion(bridge: HTMLElement) {
  const timeline = gsap.timeline({
    defaults: { ease: momo.ease },
    scrollTrigger: { trigger: bridge, start: momo.start, end: momo.end, scrub: momo.scrub, refreshPriority: -1 },
  })
    .from(bridge.querySelector("svg"), { ...momo.icon }, 0)
    .from(bridge.querySelector(".voucher-copy"), { ...momo.text }, 0)
    .from(bridge.querySelector("a"), { ...momo.link }, 0);
  return timeline.scrollTrigger!;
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
    media.add({ motion: enabled, stacked: hire.stacked }, context => {
      if (!context.conditions?.motion) return;
      const ticket = ticketMotion(section, context.conditions.stacked);
      const bridge = support.current && supportMotion(support.current);
      const observer = new ResizeObserver(() => {
        ticket.refresh();
        bridge?.refresh();
      });
      observer.observe(section.closest("section")!);
      return () => {
        observer.disconnect();
        ticket.dispose();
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
