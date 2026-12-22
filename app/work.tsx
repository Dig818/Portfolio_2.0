import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";

type Project = { title: string; image?: string; alt?: string };

// Set image to a local public path, e.g. /work/01.webp, and supply alt text.
const projects: Project[] = [
  { title: "Project 01" },
  { title: "Project 02" },
  { title: "Project 03" },
];

const twoDigits = (value: number) => String(value).padStart(2, "0");

// Called in Portfolio's useGSAP media context, after the manifesto pin.
export function animateWork(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>(".gallery")!;
  const cards = Array.from(stage.querySelectorAll<HTMLButtonElement>(".file-card"));
  const reel = stage.querySelector<HTMLElement>(".reel")!;
  reel.dataset.pinned = "true";

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: stage, start: "top top", pin: true, scrub: 1,
      end: () => "+=" + (cards.length - 1) * Math.max(innerHeight, innerWidth * .7),
    },
  });
  const center = { xPercent: 0, yPercent: 0, rotation: 0, rotationY: 0, scale: 1 };
  const waiting = { xPercent: 94, yPercent: -10, rotation: 8, rotationY: -14, scale: .73 };
  const behind = { xPercent: 102, yPercent: -15, rotation: 4, rotationY: -18, scale: .57 };
  const exit = { xPercent: -150, yPercent: 24, rotation: -12, rotationY: 17, scale: 1.06 };

  cards.forEach((card, index) => {
    const caption = card.querySelector(".file-caption");
    gsap.set(card, { transformPerspective: 1350, zIndex: cards.length - index,
      ...(index === 0 ? center : index === 1 ? waiting : behind) });
    if (index > 1) {
      timeline.to(card, { ...waiting, duration: .8, ease: "sine.inOut" }, index - 2);
    }
    if (index > 0) {
      // Let the previous file swing away before drawing this one forward.
      timeline.to(card, { ...center, duration: .85, ease: "sine.inOut" }, index - .88)
        .fromTo(caption, { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: .28, ease: "power4.out" }, index - .28);
    }
    if (index < cards.length - 1) {
      timeline.to(card, { ...exit, duration: .86, ease: "sine.inOut" }, index + .03)
        .to(caption, { opacity: 0, y: 8, duration: .23, ease: "none" }, index + .03);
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
    delete reel.dataset.pinned;
  };
}

function Artwork({ project, index }: { project: Project; index: number }) {
  if (project.image) {
    return <Image fill src={project.image} alt={project.alt ?? project.title} sizes="(max-width: 760px) 85vw, 70vw" />;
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
      <span className="file-art"><Artwork project={project} index={index} /></span>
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
    <div className="gallery chapter">
      <div className="work-heading">
        <h2 id="work-heading">Selected Work</h2>
        <span className="eyebrow">({twoDigits(projects.length)})</span>
      </div>
      <div className="reel">
        {projects.map((project, index) => <ProjectFile key={project.title} project={project} index={index} />)}
      </div>
      <div className="file-rail" aria-hidden="true"><div className="file-progress" /></div>
    </div>
  </section>;
}
