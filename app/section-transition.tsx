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
};

function score() {
  return gsap.timeline({ defaults: { ease: arrive } })
    .addLabel("overlap", start).addLabel("arrive", settle).addLabel("settle", 1);
}

function panel({field, incoming, direction, opaque}: Scene) {
  // The panel opens vertically before the artwork reaches its full width.
  return score()
    .fromTo(field, { scaleY: m.panel.y, yPercent: m.panel.offset * direction },
      { scaleY: 1, yPercent: 0, duration: start }, 0)
    .fromTo(field, { scaleX: m.panel.x }, { scaleX: 1, duration: start }, beat(m.layerMs))
    .fromTo(field, { opacity: 1 }, { opacity: 0, duration: m.overlap, ease: exit }, start)
    .fromTo(incoming, { scale: m.panel.x, opacity: opaque ? 1 : 0, yPercent: m.panel.offset * direction },
      { scale: 1, opacity: 1, yPercent: 0, duration: settle-start }, start);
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

function recess({ outgoing, incoming, direction }: Scene) {
  return score()
    .to(outgoing, { yPercent: m.recess.y * direction, duration: 1, ease: "none" }, 0)
    .to(outgoing, { scale: m.recess.scale, transformPerspective: m.perspective,
      z: m.recess.z, duration: start, ease: exit }, 0)
    .fromTo(incoming, { y: m.recess.y * direction }, { y: 0, duration: settle-start }, start);
}

function blend({ field, incoming, direction, opaque }: Scene) {
  return score()
    .fromTo(field, { opacity: 0 }, { opacity: 1, duration: start, yoyo: true, repeat: 1,
      ease: "sine.inOut" }, 0)
    .fromTo(incoming, { y: m.blend.y * direction, opacity: opaque ? 1 : 0 },
      { y: 0, opacity: 1, duration: settle-start }, start);
}

const variants = { T1: edge, T5: panel, T6: recess, T3: blend };

export function useSectionTransition({from, to, variant, direction = 1, reduced = false}: Options) {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({
      enabled: "(min-height: 560px)", reduce: "(prefers-reduced-motion: reduce)",
      opaque: "(prefers-reduced-transparency: reduce)",
    }, ctx => {
      const { enabled, reduce, opaque } = ctx.conditions!;
      if (!enabled) return;
      const section = document.querySelector<HTMLElement>(to)!;
      const stage = section.querySelector<HTMLElement>(".transition-stage")!;
      const field = stage.querySelector<HTMLElement>(".scene-field")!;
      const outgoing = document.querySelector<HTMLElement>(from)!;
      const incoming = section.querySelector<HTMLElement>("[data-arrival]")!;
      const heading = section.querySelector<HTMLElement>("h2")!;
      if (reduce || reduced) {
        if (!opaque) gsap.fromTo(heading, {opacity: .6}, {opacity: 1, duration: m.crossfadeMs/1000,
          scrollTrigger: { trigger: section, start: "top bottom", once: true }});
        return;
      }
      const build = variants[variant];
      const tl = build({ field, outgoing, incoming, direction, opaque: Boolean(opaque) });
      // The Manifesto already owns each letter's opacity during its pinned reveal.
      if (variant !== "T1") {
        const chars = SplitText.create(heading, {type: "chars", tag: "span"}).chars;
        tl.fromTo(chars, {y: m.rise, opacity: opaque ? 1 : 0}, {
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
      stage.hidden = Boolean(opaque);
      const targets = variant === "T6" ? [incoming] : [field, incoming];
      incoming.dataset.depth = String(m.depth.mid);
      heading.dataset.foreground = String(m.depth.foreground);
      const hover = section.querySelector<HTMLElement>("[data-hover]") ?? heading;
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
        for (const el of targets) el.style.willChange = active ? "transform, opacity" : "";
      }
      ScrollTrigger.create({
        trigger: section, start: "top bottom", end: "top 10%",
        scrub: m.scrub, animation: tl,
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
