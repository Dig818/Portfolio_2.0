import { motion } from "./motion-tokens";
import { TransitionStage } from "./section-transition";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import gsap from "gsap";

const work = {
  ratio: 16 / 9,
  width: "min(48.3vw, 96svh)",
  narrowWidth: "min(81vw, 88svh)",
  inset: "clamp(1.25rem, 3.2vw, 5rem)",
  headingTop: "max(5.75rem, 10svh)",
  captionGap: "clamp(.625rem, 1.1vw, 1.25rem)",
  railBottom: "6svh",
  hover: { duration: ".4s", scale: 1.025, ease: "cubic-bezier(.22,1,.36,1)" },
  scrub: .65, stepHeight: .95, perspective: 1750,
  slices: 20, bend: .065, restingBend: -.28,
  exitViewport: .88, exitWidths: 1.65, captionLift: 20,
  ease: "sine.inOut",
  enter: { start: .1, duration: .86 },
  exit: { start: .025, duration: .85 },
  caption: { in: .58, out: .18, duration: .28 },
  center: { xPercent: 0, yPercent: 0, rotation: 0, rotationY: 0, scale: 1 },
  waiting: { xPercent: 94, yPercent: -19, rotation: 6, rotationY: -14, scale: .7 },
  behind: { xPercent: 74, yPercent: -15, rotation: 3, rotationY: -10, scale: .51 },
  departing: { yPercent: 19, rotation: -10, rotationY: 14, scale: 1.24 },
};

const layout = {
  "--file-ratio": work.ratio,
  "--file-width": work.width,
  "--file-narrow": work.narrowWidth,
  "--file-inset": work.inset,
  "--file-top": work.headingTop,
  "--file-gap": work.captionGap,
  "--rail-bottom": work.railBottom,
  "--file-hover": work.hover.duration + " " + work.hover.ease,
  "--file-zoom": work.hover.scale,
} as CSSProperties;

type Project = { title: string; image?: string; alt?: string };

// TODO: Replace each numbered proof with approved client media. Set image to a local public path, e.g. /work/01.webp, and supply alt text.
const projects: Project[] = [
  { title: "Project 01" },
  { title: "Project 02" },
  { title: "Project 03" },
];

const twoDigits = (value: number) => String(value).padStart(2, "0");

// The film shows curved edges even during slow scrolling. Approximate a continuous
// quadratic surface with adjacent tangent strips, independent of wheel velocity.
function makeBend(card: HTMLElement) {
  const frame = card.querySelector<HTMLElement>(".file-frame")!;
  const art = frame.querySelector<HTMLElement>(".file-art")!;
  const mesh = document.createElement("span");
  mesh.className = "file-mesh";
  mesh.setAttribute("aria-hidden", "true");
  const strips = Array.from({ length: work.slices }, (_, i) => {
    const strip = document.createElement("span");
    const offset = i * 100 / work.slices;
    // A shared pixel hides subpixel gaps where two rotated strips meet.
    strip.style.left = offset + "%";
    strip.style.width = `calc(${100 / work.slices}% + 1px)`;
    const copy = art.cloneNode(true) as HTMLElement;
    copy.style.left = `-${offset}cqw`;
    strip.append(copy);
    mesh.append(strip);
    const x = i / work.slices;
    const curve = (u: number) => 4 * u * (1 - u);
    return { strip, height: curve(x), slope: (curve(x + 1 / work.slices) - curve(x)) * work.slices / work.ratio };
  });
  frame.append(mesh);
  const state = { amount: 0 };
  function render() {
    const depth = state.amount * work.bend;
    // At rest use the single original image so fine detail stays sharp.
    art.style.opacity = depth ? "0" : "1";
    mesh.style.opacity = depth ? "1" : "0";
    if (!depth) return;
    for (const { strip, height, slope } of strips) {
      strip.style.transform = `translateY(${100 * height * depth}%) matrix(1,${slope * depth},0,1,0,0)`;
    }
  }
  return { state, render, dispose() { mesh.remove(); art.style.removeProperty("opacity"); } };
}

// Called in Portfolio's useGSAP media context, after the manifesto pin.
export function animateWork(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>(".gallery")!;
  const cards = Array.from(stage.querySelectorAll<HTMLButtonElement>(".file-card"));
  const reel = stage.querySelector<HTMLElement>(".reel")!;
  reel.dataset.pinned = "true";

  const bends = cards.map(makeBend);
  const timeline = gsap.timeline({
    defaults: { ease: work.ease },
    scrollTrigger: {
      trigger: stage, start: "top top", pin: true, scrub: work.scrub,
      end: () => "+=" + (cards.length - 1) * innerHeight * work.stepHeight,
      invalidateOnRefresh: true,
    },
  });

  cards.forEach((card, index) => {
    const caption = card.querySelector(".file-caption");
    const bend = bends[index];
    gsap.set(card, {
      transformPerspective: work.perspective, zIndex: cards.length - index,
      ...(index === 0 ? work.center : index === 1 ? work.waiting : work.behind),
    });
    bend.state.amount = index ? work.restingBend : 0;
    bend.render();
    if (index > 1) {
      timeline.to(card, { ...work.waiting, duration: work.enter.duration }, index - 2);
    }
    if (index > 0) {
      const start = index - 1 + work.enter.start;
      const half = work.enter.duration / 2;
      timeline.to(card, { ...work.center, duration: work.enter.duration }, start)
        .to(bend.state, { amount: -1, duration: half, onUpdate: bend.render }, start)
        .to(bend.state, { amount: 0, duration: half, onUpdate: bend.render }, start + half)
        .fromTo(caption, { opacity: 0, yPercent: work.captionLift },
          { opacity: 1, yPercent: 0, duration: work.caption.duration }, index - 1 + work.caption.in);
    }
    if (index < cards.length - 1) {
      const start = index + work.exit.start;
      const half = work.exit.duration / 2;
      timeline.to(card, {
        ...work.departing, x: () => -Math.max(innerWidth * work.exitViewport, card.offsetWidth * work.exitWidths),
        duration: work.exit.duration,
      }, start)
        .to(bend.state, { amount: 1, duration: half, onUpdate: bend.render }, start)
        .to(bend.state, { amount: 0, duration: half, onUpdate: bend.render }, start + half)
        .to(caption, { opacity: 0, duration: work.caption.duration }, index + work.caption.out);
    }
  });
  timeline.to(stage.querySelector(".file-progress"), {
    scaleX: 1, duration: cards.length - 1, ease: "none",
  }, 0);

  function followFocus(event: Event) {
    const index = cards.findIndex(card => card === event.target);
    const trigger = timeline.scrollTrigger;
    if (index < 0 || !trigger || !cards[index].matches(":focus-visible")) return;
    const progress = index / (cards.length - 1);
    window.scrollTo(0, trigger.start + progress * (trigger.end - trigger.start));
    timeline.progress(progress);
  }
  reel.addEventListener("focusin", followFocus);
  return () => {
    reel.removeEventListener("focusin", followFocus);
    bends.forEach(bend => bend.dispose());
    delete reel.dataset.pinned;
  };
}

function Artwork({ project, index }: { project: Project; index: number }) {
  if (project.image) {
    return <Image fill src={project.image} alt={project.alt ?? project.title} sizes="(max-width: 760px) 81vw, 49vw" />;
  }
  return <span className="proof" aria-hidden="true">
    <span className="file-id"><span /> Production file</span>
    <span className="file-number" data-number={twoDigits(index + 1)}>{twoDigits(index + 1)}</span>
    <span className="file-register">+</span>
    <span className="pass-barcode" />
  </span>;
}

function ProjectFile({ project, index }: { project: Project; index: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button className="file-card" aria-haspopup="dialog" aria-label={`Preview ${project.title}`}
      onClick={() => dialog.current?.showModal()}>
      <span className="file-frame">
        <span className="file-art"><Artwork project={project} index={index} /></span>
      </span>
      <span className="file-caption">
        <span>{project.title}</span>
        <span aria-hidden="true">Preview ↗</span>
      </span>
    </button>
    <dialog ref={dialog} className="file-dialog" aria-label={project.title}>
      <div className="file-caption"><span>{project.title}</span>
        <button onClick={() => dialog.current?.close()}>Close ×</button>
      </div>
      <div className="file-art"><Artwork project={project} index={index} /></div>
    </dialog>
  </>;
}

export function Work() {
  return <section id="work" tabIndex={-1} aria-labelledby="work-heading">
    <div className="gallery chapter" style={layout}>
      <div className="work-lock">
        <div className="work-sheet">
          <div aria-hidden="true" className="work-topo" data-depth={motion.depth.background} />
          <TransitionStage variant="T4" />
          <div className="work-heading">
            <h2 id="work-heading">Selected Work</h2>
            <span className="eyebrow" data-hover="">({twoDigits(projects.length)})</span>
          </div>
          <div className="reel" data-arrival="">
            {projects.map((project, index) => <ProjectFile key={project.title} project={project} index={index} />)}
          </div>
          <div className="file-rail" aria-hidden="true"><div className="file-progress" /></div>
        </div>
      </div>
    </div>
  </section>;
}
