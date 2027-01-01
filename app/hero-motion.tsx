"use client";

import { useRef } from "react";
import { SplitText } from "gsap/SplitText";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { visitedProjects } from "./scroll-motion";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Trace level sets of a slowly changing height field on a coarse grid.
function contours(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  const step = 10;
  const columns = Math.ceil(width / step) + 1;
  const rows = Math.ceil(height / step) + 1;
  const values = new Float32Array(columns * rows);
  const lines = [new Path2D(), new Path2D()];
  const scale = Math.max(80, width / 13);
  for (let j = 0; j < rows; j++) {
    const y = j * step / scale;
    for (let i = 0; i < columns; i++) {
      const x = i * step / scale;
      const u = x + .48 * Math.sin(1.7*y + time) + .19 * Math.sin(3*x - y + time);
      const v = y + .55 * Math.cos(x - time) + .18 * Math.sin(2*y + x);
      values[j*columns+i] = 2.4*Math.sin(u + time) + 1.8*Math.cos(1.45*v - time)
        + Math.sin(1.9*u + v + time) + .45*Math.cos(3*v - u);
    }
  }
  for (let j = 0; j < rows-1; j++) {
    for (let i = 0; i < columns-1; i++) {
      const k = j*columns+i;
      const a = values[k], b = values[k+1], c = values[k+columns+1], d = values[k+columns];
      const x = i*step, y = j*step;
      for (let level = Math.ceil(Math.min(a,b,c,d)); level <= Math.max(a,b,c,d); level++) {
        const path = lines[level % 4 === 0 ? 1 : 0];
        let start = true;
        function point(px: number, py: number) {
          if (start) path.moveTo(px,py);
          else path.lineTo(px,py);
          start = !start;
        }
        if ((a<level)!==(b<level)) point(x+step*(level-a)/(b-a),y);
        if ((b<level)!==(c<level)) point(x+step,y+step*(level-b)/(c-b));
        if ((c<level)!==(d<level)) point(x+step*(level-d)/(c-d),y+step);
        if ((d<level)!==(a<level)) point(x,y+step*(level-a)/(d-a));
      }
    }
  }
  const colors = getComputedStyle(ctx.canvas);
  ctx.clearRect(0,0,width,height);
  ctx.lineCap = "round";
  ctx.strokeStyle = colors.getPropertyValue("--palette-ink");
  ctx.globalAlpha = .13;
  ctx.stroke(lines[0]);
  ctx.strokeStyle = colors.getPropertyValue("--contour-highlight") || colors.getPropertyValue("--palette-accent");
  ctx.globalAlpha = .24;
  ctx.lineWidth = 1.4;
  ctx.stroke(lines[1]);
  ctx.lineWidth = 1;
}

const intro = {
  turn: .56, stagger: .042, expand: .56, settle: .65, breakLead: .2,
  slide: .62, slideStagger: .055, slideEase: "power3.out",
  turnEase: "sine.inOut", expandEase: "power2.inOut", settleEase: "power2.inOut",
};

function playIntro(hero: HTMLElement, terrain: HTMLElement) {
  const words = Array.from(hero.querySelectorAll<HTMLElement>(".hero-title i"));
  const body = document.body;
  const root = document.documentElement;
  const overflow = root.style.overflow;
  const inert = body.inert;
  const gutter = root.style.scrollbarGutter;
  const removeCover = () => {
    terrain.removeAttribute("aria-busy");
    terrain.removeAttribute("data-rolling");
  };
  // Refresh starts at the hero. Direct links and history visits keep their destination.
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const reload = navigation?.type === "reload";
  const returning = history.state?.projectReturn?.originTime === performance.timeOrigin;
  if (visitedProjects && !returning && !location.hash) {
    removeCover();
    const elements = [hero, ...document.querySelectorAll(".top-bar, .mobile-header")];
    const fades = elements.map(element =>
      element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-out" })
    );
    return () => fades.forEach(fade => fade.cancel());
  }
  if (location.pathname.startsWith("/admin/") || returning || visitedProjects || navigation?.type === "back_forward" ||
      words.length !== 2 || (!reload && (location.hash || scrollY))) {
    removeCover();
    return;
  }

  const restoration = history.scrollRestoration;
  if (reload) {
    history.scrollRestoration = "manual";
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  terrain.setAttribute("aria-busy", "true");
  if (innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
  root.style.overflow = "hidden";
  body.inert = true;
  let done = false;
  let split: SplitText | undefined;
  let animation: gsap.core.Timeline | undefined;
  let launchFrame = 0;

  let locked = true;
  function unlock() {
    if (!locked) return;
    locked = false;
    body.inert = inert;
    root.style.overflow = overflow;
    root.style.scrollbarGutter = gutter;
  }

  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(launchFrame);
    window.removeEventListener("resize", finish);
    animation?.revert();
    split?.revert();
    removeCover();
    if (reload) history.scrollRestoration = restoration;
    unlock();
  }

  function settle() {
    split?.revert();
    split = undefined;
    animation?.revert();
    const start = words.map(word => word.getBoundingClientRect());
    removeCover();
    // Hand scrolling back as soon as the cover clears, before the supporting stagger.
    unlock();
    ScrollTrigger.refresh(true);
    const end = words.map(word => word.getBoundingClientRect());
    const supporting = Array.from(document.querySelectorAll<HTMLElement>(
      ".hero-role, .hero-location, .hero-actions, .pass-stage, .scroll-hint"
    )).filter(element => element.offsetHeight > 0);
    const move = gsap.timeline({ paused: true, onComplete: finish, defaults: { ease: intro.settleEase } });
    animation = move;
    words.forEach((word, i) => {
      // Invert the layout change in this paint, before the next GSAP tick.
      move.set(word.parentElement, { overflow: "visible", immediateRender: true }, 0)
        .set(word, {
          immediateRender: true,
          transformOrigin: "0 0", x: start[i].left - end[i].left, y: start[i].top - end[i].top,
          scaleX: start[i].width / end[i].width, scaleY: start[i].height / end[i].height,
        }, 0)
        .to(word, { y: 0, duration: intro.settle }, 0)
        .to(word, { x: 0, scale: 1, duration: intro.settle - intro.breakLead }, intro.breakLead);
    });
    // Keep sticky navigation at its final coordinates from the first interactive frame.
    move.from(".top-bar, .mobile-header", { opacity: 0, duration: intro.breakLead, ease: intro.slideEase }, 0);
    move.from(supporting, {
      y: 20, opacity: 0, duration: intro.slide, stagger: intro.slideStagger, ease: intro.slideEase,
    }, intro.breakLead);
    move.play();
  }

  window.addEventListener("resize", finish);
  document.fonts.ready.then(() => {
    if (done) return;
    if (scrollY && !reload) return finish();
    if (scrollY) window.scrollTo({ top: 0, behavior: "instant" });
    const depth = words[0].getBoundingClientRect().height / 2;
    split = SplitText.create(words, { type: "chars", tag: "b", aria: "none" });
    // Each slice rolls its original face upward and brings the same glyph in from below.
    const faces = split.chars.map(letter => {
      const face = document.createElement("b");
      const front = document.createElement("b");
      front.textContent = letter.textContent;
      front.style.cssText = `display:block;font-weight:inherit;backface-visibility:hidden;transform:translateZ(${depth}px)`;
      face.append(front);
      letter.replaceChildren(face);
      (letter as HTMLElement).style.cssText = "display:inline-block;font-weight:inherit;perspective:3em";
      face.style.cssText = "display:block;font-weight:inherit;transform-style:preserve-3d";
      const lower = front.cloneNode(true) as HTMLElement;
      lower.style.cssText = `position:absolute;inset:0;font-weight:inherit;backface-visibility:hidden;transform:rotateX(-90deg) translateZ(${depth}px)`;
      face.append(lower);
      return face;
    });
    // Pre-position both planes before the first visible frame, including cold reloads.
    gsap.set(faces, { z: -depth, rotationX: 0 });
    animation = gsap.timeline({ paused: true, onComplete: settle })
      .to(faces, { rotationX: 90, duration: intro.turn, stagger: intro.stagger, ease: intro.turnEase })
      .fromTo(terrain, { clipPath: "inset(42% 38%)" },
        { clipPath: "inset(0% 0%)", duration: intro.expand, ease: intro.expandEase });
    // Hydration and the first contour paint can occupy several hundred ms.
    // Warm up behind the cover, then start on a fresh tick, even on slow devices.
    let last = performance.now();
    const deadline = last + 850;
    let steady = 0;
    function launch(now: number) {
      if (done) return;
      steady = now > last && now - last < 40 ? steady + 1 : 0;
      last = now;
      if (steady < 3 && now < deadline) {
        launchFrame = requestAnimationFrame(launch);
        return;
      }
      animation?.time(intro.stagger * 2).play();
      terrain.setAttribute("data-rolling", "");
    }
    launchFrame = requestAnimationFrame(launch);
  }).catch(finish);
  return finish;
}

export function HeroMotion() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useGSAP(() => {
    const layer = canvas.current!;
    const hero = layer.closest("section")!;
    const media = gsap.matchMedia();
    const terrain = layer.parentElement!;
    let firstLoad = matchMedia("(prefers-reduced-motion: no-preference) and (scripting: enabled)").matches;
    if (!firstLoad) terrain.removeAttribute("aria-busy");
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const stopIntro = firstLoad ? playIntro(hero, terrain) : undefined;
      firstLoad = false;
      gsap.timeline({scrollTrigger: {trigger: hero, start: 0, end: () => innerHeight, scrub: 1}})
        .to(hero.querySelector(".hero-title"), { y: -80, scale: .96, ease: "none" }, 0)
        .to(hero.querySelector(".scroll-hint"), { opacity: 0, duration: .16, ease: "none" }, 0)
        .to(layer, { y: 38, ease: "none" }, 0);

      const ctx = layer.getContext("2d");
      if (!ctx) return stopIntro;
      let last = 0;
      const repaint = () => {
        const w = layer.clientWidth, h = layer.clientHeight;
        const ratio = Math.min(devicePixelRatio, 1.5);
        if (layer.width !== Math.round(w*ratio) || layer.height !== Math.round(h*ratio)) {
          layer.width = Math.round(w*ratio);
          layer.height = Math.round(h*ratio);
          ctx.setTransform(ratio,0,0,ratio,0,0);
        }
        contours(ctx,w,h,last*.23);
      };
      function draw(time: number) {
        if (time-last < 1/24) return;
        last = time;
        repaint();
      }
      // The fixed canvas remains visible after the hero's animation pauses.
      // Paint the same frame in the new palette before the theme reveal snapshots it.
      const palette = new MutationObserver(repaint);
      palette.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      const size = new ResizeObserver(repaint);
      size.observe(layer);
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) gsap.ticker.add(draw);
        else gsap.ticker.remove(draw);
      });
      observer.observe(hero);
      return () => {
        stopIntro?.();
        observer.disconnect();
        palette.disconnect();
        size.disconnect();
        gsap.ticker.remove(draw);
      };
    });
    return () => media.revert();
  }, []);
  return <div className="terrain" aria-busy="true" aria-hidden="true"><canvas ref={canvas} /></div>;
}
