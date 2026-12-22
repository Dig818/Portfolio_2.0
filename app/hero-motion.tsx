"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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

export function HeroMotion() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useGSAP(() => {
    const layer = canvas.current!;
    const hero = layer.closest("section")!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(hero.querySelectorAll(".hero-title i"), { yPercent: 100 },
        { yPercent: 0, duration: 1.05, stagger: .08, ease: "power4.out" });
      gsap.timeline({scrollTrigger: {trigger: hero, start: 0, end: () => innerHeight, scrub: 1}})
        .to(hero.querySelector(".hero-title"), { y: -80, scale: .96, ease: "none" }, 0)
        .to(hero.querySelector(".scroll-hint"), { opacity: 0, duration: .16, ease: "none" }, 0)
        .to(layer, { y: 38, ease: "none" }, 0);

      const ctx = layer.getContext("2d");
      if (!ctx) return;
      let last = -1;
      function draw(time: number) {
        if (time-last < 1/24 || !ctx) return;
        last = time;
        const w = layer.clientWidth, h = layer.clientHeight;
        const ratio = Math.min(devicePixelRatio, 1.5);
        if (layer.width !== Math.round(w*ratio) || layer.height !== Math.round(h*ratio)) {
          layer.width = Math.round(w*ratio);
          layer.height = Math.round(h*ratio);
          ctx.setTransform(ratio,0,0,ratio,0,0);
        }
        contours(ctx,w,h,time*.23);
      }
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) gsap.ticker.add(draw);
        else gsap.ticker.remove(draw);
      });
      observer.observe(hero);
      return () => { observer.disconnect(); gsap.ticker.remove(draw); };
    });
    return () => media.revert();
  }, []);
  return <div className="terrain" aria-hidden="true"><canvas ref={canvas} /></div>;
}
