export const motion = {
  arrive: ".16,1,.3,1", exit: ".7,0,.84,0",
  perspective: 1600, overlap: .35, scrub: .6, lerp: .09,
  depth: { background: -.4, mid: 0, foreground: .6 },
  duration: 1200, settleMs: 8, settleScale: 1.002,
  layerMs: 40, glyphMs: 18, listMs: 60, bodyMs: 80,
  crossfadeMs: 240, rise: 12, hover: 6, hoverMs: 400,
  saturation: { out: .65, incoming: .6 },
  edge: { bars: 18, pattern: [.24, .8, .4, 1, .56, .32] },
  zoom: { reveal: 2.45, hold: .42, duration: 1.12, feather: 24, scale: 30, stem: 15 },
  chapter: {
    desktopMs: 1400, mobileMs: 1000, mobile: "(max-width: 767px)",
    workScrub: .8, reducedStart: "top 65%", midMs: 80, foregroundMs: 160, titleMs: 200,
    settleWindowMs: 200, fade: .7, depthTravel: 24, topoTravel: 5,
    out: { scale: .92, z: -180, y: -24, rotationX: 2.5 },
    in: { scale: 1.08, z: 120, y: 32, rotationX: -2 },
    dim: "blur(10px) saturate(65%) brightness(72%)",
    soft: "blur(12px) saturate(60%) brightness(70%)",
    clear: "blur(0px) saturate(100%) brightness(100%)",
  },
  blend: { y: 14 },
} as const;

export type Variant = "T1" | "T4" | "T6" | "T3";
