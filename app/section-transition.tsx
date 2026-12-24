"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { motion as m, type Variant } from "./motion-tokens";

gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase, SplitText);
const arrive = CustomEase.create("chapter-arrive", m.arrive);
const exit = CustomEase.create("chapter-exit", m.exit);
const beat = (ms: number) => ms / m.duration;
const start = m.overlap;
const settle = 1 - beat(m.settleMs);

export function TransitionStage({ variant }: { variant: Variant }) {
  return <div hidden className="transition-stage" data-variant={variant} aria-hidden="true"
    style={{ perspective: m.perspective }}>
    <div className="scene-field" data-depth={m.depth.background}>
      {variant === "T1" && Array.from({length: m.edge.bars}, (_, i) => <i key={i} />)}
    </div>
  </div>;
}

type Options = {
  from: string;
  to: string;
  variant: Variant;
  direction?: 1 | -1;
  reduced?: boolean;
};

type Scene = {
  field: HTMLElement;
  outgoing: HTMLElement;
  incoming: HTMLElement;
  direction: number;
  opaque: boolean;
  ms: number;
  section: HTMLElement;
};

function score() {
  return gsap.timeline({ defaults: { ease: arrive } })
    .addLabel("overlap", start).addLabel("arrive", settle).addLabel("settle", 1);
}

function typography(scene: Scene) {
  const { outgoing } = scene;
  const page = outgoing.parentElement!;
  const letters = Array.from(outgoing.querySelectorAll("span"));
  const glyphs = letters.filter(glyph => glyph.textContent?.toLowerCase() === "i");
  // Measure in local layout coordinates, unaffected by the current scrub transform.
  const center = () => ({ x: outgoing.offsetWidth / 2, y: outgoing.offsetHeight / 2 });
  let stem: HTMLElement | undefined;
  function measure() {
    const { x, y } = center();
    const distance = (el: HTMLElement) => Math.hypot(el.offsetLeft - x, el.offsetTop - y);
    stem?.removeAttribute("data-stem");
    stem = glyphs.sort((a,b) => distance(a) - distance(b))[0];
    stem?.setAttribute("data-stem", "");
  }
  measure();
  ScrollTrigger.addEventListener("refreshInit", measure);
  gsap.context(() => () => {
    ScrollTrigger.removeEventListener("refreshInit", measure);
    stem?.removeAttribute("data-stem");
  });

  // Timeline units are viewport heights. A single playhead keeps the complete
  // sentence on screen for the hold, even on a flick or a direction change.
  const { reveal, hold, duration, feather, scale } = m.zoom;
  const step = reveal / (letters.length - 1 + feather);
  const zoomAt = reveal + hold;
  gsap.set(letters, { opacity: .15 });
  const reading = gsap.timeline({ paused: true })
    .to(letters, { opacity: 1, stagger: step, duration: feather * step, ease: "sine.inOut" })
    .fromTo(outgoing, { scale: 1, x: 0, y: 0 }, {
      scale, duration, ease: "power4.in",
      x: () => stem ? (center().x - stem.offsetLeft - stem.offsetWidth/2) * scale : 0,
      y: () => stem ? (center().y - stem.offsetTop - stem.offsetHeight/2) * scale : 0,
    }, zoomAt)
    .fromTo(outgoing, { "--stem-width": 0 }, {
      "--stem-width": m.zoom.stem, duration: duration * .22, ease: "power2.in",
    }, zoomAt + duration * .78);
  ScrollTrigger.create({
    trigger: page, start: "top top", end: () => "+=" + innerHeight * (zoomAt + duration),
    pin: true, scrub: m.scrub, animation: reading, invalidateOnRefresh: true,
  });

  return chapterArrival(scene);
}

// Author in seconds. ScrollTrigger maps the complete score onto the boundary.
function chapterArrival({section, incoming, opaque, ms}: Scene, push = false) {
  const c = m.chapter;
  const total = ms / 1000;
  const at = push ? total * m.overlap : 0;
  const span = total - at;
  const tl = gsap.timeline({defaults: {ease: arrive}})
    .addLabel("overlap", total * m.overlap)
    .addLabel("arrive", at + span * c.fade)
    .addLabel("settle", total - c.settleWindowMs / 1000);
  const heading = section.querySelector("h2")!;
  const chars = SplitText.create(heading, {type: "chars", tag: "span"}).chars;
  const show = opaque ? 1 : 0;
  const mid = push ? section.querySelector(".craft-grid") : incoming;
  const front = section.querySelector(push ? ".frames" : ".work-heading");
  const layer = (node: Element | null, delay: number, y: number) => {
    if (node) tl.fromTo(node, {y, opacity: show}, {
      y: 0, opacity: 1, duration: span - delay / 1000,
    }, at + delay / 1000);
  };
  layer(mid, c.midMs, m.rise);
  layer(front, c.foregroundMs, m.rise * m.depth.foreground);
  gsap.set(chars, {y: m.rise, opacity: show});
  tl.to(chars, { y: 0, opacity: 1, stagger: m.glyphMs / 1000,
    duration: (span - c.titleMs / 1000) * m.overlap }, at + c.titleMs / 1000);
  const settleTarget = push ? heading : incoming;
  tl.to(settleTarget, {scale: m.settleScale, duration: m.settleMs / 1000, ease: exit}, "settle")
    .to(settleTarget, {scale: 1, duration: (c.settleWindowMs - m.settleMs) / 1000}, "settle+=" + m.settleMs / 1000);
  return tl;
}

function edge({ field, outgoing, direction }: Scene) {
  return score()
    .fromTo(field.children, { scaleY: 0 }, {
      scaleY: (i: number) => m.edge.pattern[i % m.edge.pattern.length],
      stagger: { amount: start, from: direction === 1 ? "start" : "end" },
      duration: start, yoyo: true, repeat: 1, ease: "sine.inOut",
    }, 0)
    .to(outgoing, { y: -m.rise * direction, duration: start * 2, ease: exit }, 0);
}

// Both directions use the same poses. Select a new lead plane only at a
// completed endpoint, so a mid-scrub reversal retraces the current animation.
function planeScore(scene: Scene, back: boolean) {
  const { outgoing: sheet, section, incoming, opaque, ms } = scene;
  const craft = section.querySelector<HTMLElement>(".craft-plane") ?? incoming;
  const [from, to] = back ? [craft, sheet] : [sheet, craft];
  const c = m.chapter;
  const duration = ms / 1000;
  const at = duration * m.overlap;
  const span = duration - at;
  const neutral = {scale: 1, z: 0, y: 0, rotationX: 0, transformPerspective: m.perspective,
    filter: opaque ? "none" : c.clear};
  const tl = gsap.timeline({paused: true, defaults: { immediateRender: false }});
  tl.set(to, {opacity: 0}, 0)
    .fromTo(from, neutral, {...c.out, duration, ease: exit, filter: opaque ? "none" : c.dim}, 0)
    .fromTo(from, {opacity: 1}, {opacity: 0, duration: duration * (1-c.fade), ease: exit}, duration * c.fade)
    .fromTo(to, {...c.in, transformPerspective: m.perspective, filter: opaque ? "none" : c.soft},
      {...neutral, duration: span, ease: arrive}, at)
    .fromTo(to, {opacity: 0}, {opacity: 1, duration: span * c.fade, ease: arrive}, at);
  const layers = [".work-heading", ".reel", ".work-topo"];
  layers.forEach((selector, index) => {
    const layer = sheet.querySelector(selector);
    if (!layer) return;
    const delay = back ? at + (layers.length - 1 - index) * c.midMs / 1000 : index * m.layerMs / 1000;
    const depth = [m.depth.foreground, m.depth.mid, m.depth.background][index];
    const rest = {z: 0, yPercent: 0};
    const displaced = {z: -c.depthTravel * depth, yPercent: c.topoTravel * depth};
    tl.fromTo(layer, back ? displaced : rest, {
      ...(back ? rest : displaced), duration: duration - delay, ease: back ? arrive : exit,
    }, delay);
  });
  return tl;
}

function pushBack(scene: Scene) {
  const details = chapterArrival(scene, true).pause();
  const forward = planeScore(scene, false);
  const reverse = planeScore(scene, true);
  const position = { progress: 0 };
  let back = scene.direction === -1;
  let previous = back ? 1 : 0;
  const sheet = scene.outgoing.closest("#work");
  function render() {
    const p = position.progress;
    if (previous === 1 && p < 1) back = true;
    if (previous === 0 && p > 0) back = false;
    sheet?.toggleAttribute("data-returning", back && p > 0 && p < 1);
    details.progress(back ? 1 : p);
    if (back) reverse.progress(1-p);
    else forward.progress(p);
    previous = p;
  }
  // Render the first frame before the page is painted.
  gsap.set(scene.section.querySelector(".craft-plane") ?? scene.incoming, {opacity: 0});
  gsap.context(() => () => sheet?.removeAttribute("data-returning"));
  return gsap.timeline({onUpdate: render})
    .addLabel("overlap", scene.ms * m.overlap / 1000)
    .addLabel("arrive", scene.ms * m.chapter.fade / 1000)
    .addLabel("settle", (scene.ms - m.chapter.settleWindowMs) / 1000)
    .to(position, {progress: 1, duration: scene.ms / 1000, ease: "none"});
}

function blend({ field, incoming, direction, opaque }: Scene) {
  return score()
    .fromTo(field, { opacity: 0 }, { opacity: 1, duration: start, yoyo: true, repeat: 1,
      ease: "sine.inOut" }, 0)
    .fromTo(incoming, { y: m.blend.y * direction, opacity: opaque ? 1 : 0 },
      { y: 0, opacity: 1, duration: settle-start }, start);
}

const variants = { T1: edge, T4: typography, T6: pushBack, T3: blend };

export function useSectionTransition({from, to, variant, direction = 1, reduced = false}: Options) {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({
      mobile: m.chapter.mobile, enabled: "(min-height: 560px)", reduce: "(prefers-reduced-motion: reduce)",
      opaque: "(prefers-reduced-transparency: reduce)",
    }, ctx => {
      const { enabled, reduce, opaque } = ctx.conditions!;
      if (!enabled && !reduce && !reduced) return;
      const section = document.querySelector<HTMLElement>(to)!;
      const stage = section.querySelector<HTMLElement>(".transition-stage")!;
      const field = stage.querySelector<HTMLElement>(".scene-field")!;
      const outgoing = document.querySelector<HTMLElement>(from)!;
      const incoming = section.querySelector<HTMLElement>("[data-arrival]")!;
      const heading = section.querySelector<HTMLElement>("h2")!;
      if (reduce || reduced) {
        if (variant === "T6") {
          const fade = gsap.timeline({paused: true, defaults: { duration: m.crossfadeMs / 1000, ease: "none" }})
            .fromTo(outgoing, {opacity: 1}, {opacity: 0}, 0)
            .fromTo(section, {opacity: 0}, {opacity: 1}, 0);
          ScrollTrigger.create({ trigger: section, start: m.chapter.reducedStart, animation: fade,
            toggleActions: "play none none reverse" });
          return;
        }
        if (!opaque) gsap.fromTo(heading, {opacity: .6}, {opacity: 1, duration: m.crossfadeMs/1000,
          scrollTrigger: { trigger: section, start: "top bottom", once: true }});
        return;
      }
      const build = variants[variant];
      const ms = ctx.conditions?.mobile ? m.chapter.mobileMs : m.chapter.desktopMs;
      const tl = build({ field, outgoing, incoming, direction, opaque: Boolean(opaque), ms, section });
      if (variant === "T1" || variant === "T3") {
        // The Manifesto already owns each letter's opacity during its pinned reveal.
        if (variant !== "T1") {
          const chars = SplitText.create(heading, {type: "chars", tag: "span"}).chars;
          gsap.set(chars, {y: m.rise, opacity: opaque ? 1 : 0});
          tl.to(chars, {
            y: 0, opacity: 1, stagger: beat(m.glyphMs), duration: beat(m.bodyMs),
          }, start);
        }
        const copy = section.querySelectorAll("[data-follow]");
        if (copy.length) tl.fromTo(copy, { opacity: opaque ? 1 : 0, y: m.rise }, {
          opacity: 1, y: 0, duration: start, stagger: beat(m.listMs),
        }, start + beat(m.bodyMs));
        tl.to(incoming, {scale: m.settleScale, duration: beat(m.settleMs), ease: exit}, settle)
          .to(incoming, {scale: 1, duration: beat(m.settleMs)}, 1);
        if (!opaque) {
          // Filter the visible file, not the full sheet containing all 60 bend strips.
          const ink = outgoing.querySelector(".file-card:last-of-type .file-art") ?? outgoing;
          const face = incoming.querySelector(".file-card:first-of-type .file-art") ?? incoming;
          tl.to(ink, { filter: `saturate(${m.saturation.out})`, ease: exit,
            duration: start * 2 }, 0);
          tl.fromTo(face, {filter: `saturate(${m.saturation.incoming})`},
            {filter: "none", duration: m.overlap}, start);
        }
      }
      stage.hidden = Boolean(opaque);
      const push = variant === "T6";
      const plane = section.querySelector<HTMLElement>(".craft-plane");
      const workLock = outgoing.closest<HTMLElement>(".work-lock");
      const craftLock = section.querySelector<HTMLElement>(".craft-lock");
      const targets = push && plane ? [outgoing, plane] : [field, incoming];
      // Cancel native travel on the outer wrappers. Only the depth score is damped.
      function align(progress: number) {
        if (!push || !workLock || !craftLock) return;
        const active = progress > 0 && progress < 1;
        workLock.style.translate = active ? `0 ${progress * innerHeight}px` : "";
        craftLock.style.translate = active ? `0 ${(progress - 1) * innerHeight}px` : "";
        section.toggleAttribute("data-crossing", active);
      }
      incoming.dataset.depth = String(m.depth.mid);
      heading.dataset.foreground = String(m.depth.foreground);
      // The zoom owns the Manifesto heading's x translation, even after a fast jump.
      const hover = section.querySelector<HTMLElement>("[data-hover]") ?? (variant === "T1" ? field : heading);
      let until = 0;
      const drift = gsap.quickTo(hover, "x", { duration: m.hoverMs/1000, ease: arrive });
      const resetHover = gsap.delayedCall(m.hoverMs/1000, () => drift(0)).pause();
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || performance.now() > until) return;
        const x = (event.clientX / innerWidth * 2 - 1) * m.hover;
        drift(x);
      };
      if (matchMedia("(hover:hover)").matches) section.addEventListener("pointermove", move);
      function promote(active: boolean) {
        stage.toggleAttribute("data-moving", active);
        for (const el of targets) el.style.willChange = active ? (push && !opaque ? "transform, opacity, filter" : "transform, opacity") : "";
      }
      ScrollTrigger.create({
        trigger: section, start: "top bottom", end: push ? "top top" : "top 10%",
        onUpdate: self => align(self.progress),
        onRefresh: self => align(self.progress),
        scrub: variant === "T4" ? m.chapter.workScrub : m.scrub, animation: tl,
        onToggle: self => promote(self.isActive),
        onScrubComplete: self => {
          promote(false);
          if (self.progress === 1) {
            until = performance.now() + m.hoverMs;
            resetHover.restart(true);
          }
        },
      });
      return () => {
        section.removeEventListener("pointermove", move);
        align(0);
        resetHover.kill();
        drift.tween.kill();
        promote(false);
        delete incoming.dataset.depth;
        delete heading.dataset.foreground;
        stage.hidden = true;
      };
    });
    return () => media.revert();
  }, { dependencies: [from, to, variant, direction, reduced], revertOnUpdate: true });
}
