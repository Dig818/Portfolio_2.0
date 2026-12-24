"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "./motion-tokens";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ScrollMotion() {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: reduce)", () => {
      const focusCraft = () => {
        if (location.hash === "#craft") document.querySelector<HTMLElement>("#craft h2")?.focus({preventScroll: true});
      };
      window.addEventListener("hashchange", focusCraft);
      return () => window.removeEventListener("hashchange", focusCraft);
    });
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        autoRaf: false, lerp: motion.lerp,
        virtualScroll: () => !document.body.inert,
        prevent: node => node.matches("dialog, textarea, .theme-options"),
      });
      // Give same-page links a single scroll owner while retaining history and focus.
      function follow(event: MouseEvent) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link || !link.hash || link.target || link.hasAttribute("download")) return;
        const target = document.getElementById(link.hash.slice(1));
        if (!target) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, "", link.hash);
        target.focus({ preventScroll: true });
        // Focus and sticky-header clicks can move native scroll between ticker frames.
        const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        const destination = window.scrollY + target.getBoundingClientRect().top - (target.id === "craft" ? 0 : padding);
        const heading = target.querySelector<HTMLElement>("h1,h2");
        lenis.scrollTo(destination, { duration: .85, onComplete: () => {
          if (heading && document.activeElement === target) {
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
          }
        }});
      }
      document.addEventListener("click", follow);
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        document.removeEventListener("click", follow);
        gsap.ticker.remove(tick);
        lenis.destroy();
        gsap.ticker.lagSmoothing(500, 33);
      };
    });
    return () => media.revert();
  }, []);
  return null;
}
