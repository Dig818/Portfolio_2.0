"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "./motion-tokens";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ScrollMotion() {
  const pathname = usePathname();
  const returning = useRef<{ path: string; top: number; href: string; occurrence: number; menu: boolean } | null>(null);
  useEffect(() => {
    function remember(event: MouseEvent) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a");
      if (!link || !link.pathname.startsWith("/projects") || link.origin !== location.origin) return;
      const projectReturn = {
        path: location.pathname, top: scrollY, href: link.href, originTime: performance.timeOrigin,
        occurrence: Array.from(document.links).filter(item => item.href === link.href).indexOf(link),
        menu: !!link.closest("#mobile-menu"),
      };
      history.replaceState({ ...history.state, projectReturn }, "");
    }
    function restore(event: PopStateEvent) {
      returning.current = event.state?.projectReturn ?? null;
    }
    document.addEventListener("click", remember, true);
    window.addEventListener("popstate", restore);
    return () => {
      document.removeEventListener("click", remember, true);
      window.removeEventListener("popstate", restore);
    };
  }, []);

  useEffect(() => {
    const saved = returning.current;
    if (!saved || saved.path !== pathname) return;
    // Wait for Next's focus handling and the gallery's pin spacers.
    const frame = requestAnimationFrame(() => {
      returning.current = null;
      const matches = Array.from(document.links).filter(item => item.href === saved.href);
      const link = saved.menu
        ? document.querySelector<HTMLButtonElement>('[aria-controls="mobile-menu"]')
        : matches[saved.occurrence] ?? matches[0];
      link?.focus({ preventScroll: true });
      window.scrollTo({ top: saved.top, behavior: "instant" });
      ScrollTrigger.update();
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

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
        prevent: node => node.matches("dialog, textarea"),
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
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        const destination = window.scrollY + target.getBoundingClientRect().top - margin;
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
