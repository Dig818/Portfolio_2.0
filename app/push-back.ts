import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { animateWork } from "./work";

gsap.registerPlugin(SplitText);

// Master time is measured in stage heights. The handoff takes one height.
const score = {
  reveal: 2.45, overlap: .35, fade: .7, scrub: .6,
  desktop: { z: 1, tilt: 1, blur: 12, seconds: 1.4 },
  mobile: { z: .5, tilt: 0, blur: 6, seconds: 1 },
};

export function pushBack(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>(".push-track")!;
  const stage = track.querySelector<HTMLElement>(".push-stage")!;
  const a = stage.querySelector<HTMLElement>("#manifesto")!;
  const b = stage.querySelector<HTMLElement>(".work-plane")!;
  const gallery = b.querySelector<HTMLElement>(".gallery")!;
  const media = gsap.matchMedia();
  let initialHash = location.hash;

  media.add({
    desktop: "(min-width: 768px)", mobile: "(max-width: 767.99px)",
    transparent: "(prefers-reduced-transparency: reduce)",
  }, context => {
    if (context.conditions?.transparent) return;
    const { z, tilt, blur, seconds } = context.conditions?.mobile ? score.mobile : score.desktop;
    const { reveal, overlap, fade } = score;
    const arrival = reveal + 1;
    const clear = "blur(0px) saturate(100%) brightness(100%)";
    const master = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    const letters = a.querySelectorAll("h2 span");
    // Set every glyph before seeking into the stagger on refresh or reverse.
    gsap.set(letters, { opacity: .15 });
    const step = reveal / (letters.length - 1 + 24);
    master.to(letters, {
      opacity: 1, stagger: step, duration: 24*step, ease: "sine.inOut",
    }, 0);
    const handoff = gsap.timeline({ defaults: { ease: "none" } });
    handoff
      .fromTo(a, { scale: 1, z: 0, y: 0, rotationX: 0 },
        { scale: .92, z: -180*z, y: -24, rotationX: 2.5*tilt, duration: 1 }, 0)
      .to(a.querySelector("h2"), { z: -24*z, y: -6, duration: 1 }, 0)
      .fromTo(a, { filter: clear }, {
        filter: `blur(${Math.min(10, blur)}px) saturate(65%) brightness(72%)`, duration: 1,
      }, 0)
      .to(a, { opacity: 0, duration: 1-fade }, fade)
      .fromTo(b, {
        scale: 1.08, z: 120*z, y: 32, rotationX: -2*tilt,
        filter: `blur(${blur}px) saturate(60%) brightness(70%)`,
      }, { scale: 1, z: 0, y: 0, rotationX: 0, filter: clear, duration: 1-overlap }, overlap)
      .fromTo(b, { opacity: 0 }, { opacity: 1, duration: (1-overlap)*.7 }, overlap)
      .fromTo(gallery, { scale: 1 }, {
        scale: 1.002, yoyo: true, repeat: 1, duration: .1/seconds,
      }, 1-.2/seconds);
    const staggerScale = (context.conditions?.mobile ? .6 : 1) / (seconds*1000);
    const delay = (ms: number) => overlap + ms * staggerScale;
    const title = SplitText.create(b.querySelector("h2")!, { type: "chars", tag: "span" });
    handoff.fromTo(title.chars, { y: 6 }, {
      y: 0, duration: 240*staggerScale, stagger: 18*staggerScale,
    }, delay(200));
    handoff.fromTo(b.querySelector(".work-heading"), { y: 12 }, { y: 0, duration: 1-delay(80) }, delay(80))
      .fromTo(b.querySelector(".file-rail"), { y: 6 }, { y: 0, duration: 1-delay(160) }, delay(160));
    master.add(handoff, reveal);
    const disposeWork = animateWork(root, master, arrival);
    track.style.setProperty("--work-start", arrival*100 + "svh");
    track.style.setProperty("--track-height", (master.duration()+1)*100 + "svh");
    track.classList.add("is-staged");

    // Keep focusable cards out of the hidden plane. Change classes only at boundaries.
    let phase = "";
    function syncPlanes() {
      const time = master.time();
      const next = time <= reveal ? "read" : time < arrival-.001 ? "push" : "work";
      if (next === phase) return;
      phase = next;
      stage.dataset.phase = next;
      gallery.inert = next !== "work";
    }
    master.eventCallback("onUpdate", syncPlanes);
    syncPlanes();
    const trigger = ScrollTrigger.create({
      trigger: track, animation: master, start: "top top",
      end: () => "+=" + (track.offsetHeight - stage.offsetHeight),
      scrub: score.scrub, invalidateOnRefresh: true,
    });
    // The browser may have resolved the fragment against the server's stacked layout.
    const frame = requestAnimationFrame(() => {
      if (initialHash === "#work" && location.hash === initialHash) {
        window.scrollTo(0, scrollY + track.querySelector("#work")!.getBoundingClientRect().top);
        trigger.update();
        master.time(arrival);
      }
      initialHash = "";
    });
    return () => {
      cancelAnimationFrame(frame);
      disposeWork();
      gallery.inert = false;
      delete stage.dataset.phase;
      track.classList.remove("is-staged");
      track.style.removeProperty("--work-start");
      track.style.removeProperty("--track-height");
    };
  });
  return () => media.revert();
}
