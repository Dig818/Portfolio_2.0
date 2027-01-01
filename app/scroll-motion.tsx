"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "./motion-tokens";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Client document lifetime only. A full refresh starts a new visit.
export let visitedProjects = false;

export function ScrollMotion() {
  const pathname = usePathname();
  // Native scrolling for editors, including sticky tools, textareas and drawers.
  if (pathname.startsWith("/admin") && !pathname.endsWith("/preview")) return null;
  return <PublicMotion pathname={pathname} />;
}

function PublicMotion({pathname}:{pathname:string}) {
  const smooth = useRef<Lenis | null>(null);
  const returning = useRef<{ path: string; top: number; href: string; occurrence: number } | null>(null);
  useEffect(() => {
    function remember(event: MouseEvent) {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>("a");
      if (!link || !link.pathname.startsWith("/projects") || link.origin !== location.origin) return;
      const projectReturn = {
        path: location.pathname, top: scrollY, href: link.href, originTime: performance.timeOrigin,
        occurrence: Array.from(document.links).filter(item => item.href === link.href).indexOf(link),
      };
      history.replaceState({ ...history.state, projectReturn }, "");
    }
    function restore(event: PopStateEvent) {
      returning.current = event.state?.projectReturn ?? null;
    }
    function leaveHome(event: PageTransitionEvent) {
      // Browsers can restore the old entry before the new document runs any JS.
      // Leave cached history visits alone so Back still resumes in place.
      if (!event.persisted && location.pathname === "/") history.scrollRestoration = "manual";
    }
    window.addEventListener("pagehide", leaveHome);
    document.addEventListener("click", remember, true);
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("pagehide", leaveHome);
      document.removeEventListener("click", remember, true);
      window.removeEventListener("popstate", restore);
    };
  }, []);

  useLayoutEffect(() => {
    if (pathname.startsWith("/projects")) visitedProjects = true;
    const saved = returning.current;
    function position(top: number) {
      if (smooth.current) {
        smooth.current.resize();
        smooth.current.scrollTo(top, { immediate: true, force: true });
      } else {
        window.scrollTo({ top, behavior: "instant" });
      }
    }
    if (!saved || saved.path !== pathname) {
      returning.current = null;
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (pathname === "/" && !visitedProjects && navigation?.type === "reload") {
        // Reset native scroll and Lenis before either can seed a pin with the
        // previous position. ScrollTrigger also caches the restoration mode.
        position(0);
        const frame = requestAnimationFrame(() => {
          position(0);
          ScrollTrigger.clearScrollMemory("auto");
        });
        return () => {
          cancelAnimationFrame(frame);
          ScrollTrigger.clearScrollMemory("auto");
        };
      }
      const homeFromProjects = pathname === "/" && visitedProjects;
      if (location.hash || (!homeFromProjects && !pathname.startsWith("/projects"))) return;
      // Stop momentum from the previous page, then account for pin teardown.
      position(0);
      const frame = requestAnimationFrame(() => position(0));
      return () => cancelAnimationFrame(frame);
    }
    // Wait for Next's focus handling and the gallery's pin spacers.
    const frame = requestAnimationFrame(() => {
      returning.current = null;
      const matches = Array.from(document.links).filter(item => item.href === saved.href);
      const link = matches[saved.occurrence] ?? matches[0];
      link?.focus({ preventScroll: true });
      position(saved.top);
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
      smooth.current = lenis;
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
        smooth.current = null;
        lenis.destroy();
        gsap.ticker.lagSmoothing(500, 33);
      };
    });
    return () => media.revert();
  }, []);
  return null;
}
