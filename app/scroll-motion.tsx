"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ScrollMotion() {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        autoRaf: false,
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
        const destination = window.scrollY + target.getBoundingClientRect().top - (target.matches(".is-staged #work") ? 0 : padding);
        lenis.scrollTo(destination, { duration: .85 });
      }
      document.addEventListener("click", follow);
      // Let Lenis own the final few pixels too. Never snap during the overlap.
      function settlePush() {
        if (lenis.isScrolling || lenis.isTouching || document.body.inert ||
            document.querySelector("dialog[open]")) return;
        const marker = document.querySelector(".is-staged #work");
        const stage = document.querySelector<HTMLElement>(".is-staged .push-stage");
        if (!marker || !stage) return;
        const remaining = marker.getBoundingClientRect().top;
        const height = stage.offsetHeight;
        if (remaining <= 1 || remaining >= height - 1) return;
        if (remaining > height * .15 && remaining < height * .85) return;
        const offset = remaining < height / 2 ? remaining : remaining - height;
        lenis.scrollTo(window.scrollY + offset, { duration: .32 });
      }
      let idle: number | undefined;
      lenis.on("scroll", () => {
        window.clearTimeout(idle);
        idle = window.setTimeout(settlePush, 260);
      });
      const tick = (seconds: number) => lenis.raf(seconds * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      return () => {
        window.clearTimeout(idle);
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
