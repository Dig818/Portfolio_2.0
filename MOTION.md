# Chapter transitions

## 1. Reference catalog

The 92.02s, 30fps clip presents seven scroll examples. Ranges include replays and presenter cuts. The geometry, triggers, timings and curves are visual estimates from normal-time samples and a 0.25× timeline sampled at half-second source intervals. The source code and live wheel input are unavailable. The final ten seconds are the presenter’s outro.

| ID and seconds | Category and trigger | Planes, back to front | Signature and character | Perceived run / overlap | Risk | Reduced replacement |
|---|---|---|---|---|---|---|
| T1 7–16 | Animated seam, scroll | Outgoing hero, incoming surface, moving edge | Rounded lobes become staggered square cells in the second example. A final angled edge sweeps in one piece. Playful and rhythmic. | .8s / 35% | Too many tiles | Static rule |
| T2 17–27 | Fullscreen media takeover, scroll | Page, focal image, title | The room rises from below, the landscape expands from center and the beach keeps its subject in frame while the margins close. Weighted. | 1.4s / 55% | Scaling a large image | Inset still |
| T3 28–38 | Seamless blend, scroll | Landscape with title, light veil, body copy | The horizon disappears before the new text resolves. A second pass reverses the veil. Soft and gradual. | 1.2s / 50% | Overdraw | Copy in normal flow |
| T4 39–48 | Type zoom, scroll | Page, headline, next heading | One stem grows into the full background, then the next title rises. Repeated in reverse. Decisive. | 1.6s / 25% | Large raster layers | Stationary type |
| T5 49–59 | Panel expansion, scroll | Paper, centered panel, new copy | Height leads width. The second example keeps a slim frame longer. Taut then relaxed. | 1.3s / 35% | Raster scale | Full-size panel |
| T6 59–69 | Push-back, scroll | Receding light sheet, rising dark plane | Side margins open and the upper page dims as the next section crosses it. Repeated reversals. Heavy. | 1.1s / 40% | Filter memory | Separate chapters |
| T7 69–82 | Shared element, apparent scroll | Card deck, selected cover, destination | The stack fans out, a photo fills its parent, then a phone screen fills the page. Continuous, anchored. | 1.5s / 45% | Duplicated media | Original object |

### Estimated source transforms

E = cubic-bezier(.16,1,.3,1), X = cubic-bezier(.7,0,.84,0), L = linear under scroll. Percent offsets are relative to the layer. Pairs on one row move together. These are reference estimates, not recorded CSS values.

| Layer | Property | From | To | Duration | Delay | Easing |
|---|---|---|---|---|---|---|
| T1 incoming / edge | Y / local Y | 100% / 12px | 0 / 0 | .8s / .32s | 0 / 40ms per group | L / E |
| T2 image | scale / Y | .32 / 25% | 1 / 0 | 1.4s | 0 | L |
| T2 title | opacity | 0 | 1 | .4s | .9s | E |
| T3 veil | opacity | 0 | 1 | .85s | 0 | L |
| T3 copy | Y / opacity | 20px / 0 | 0 / 1 | .6s | .6s | E |
| T4 glyph | scale | 1 | approximately 25 | 1.2s | 0 | X |
| T4 heading | Y | 100% | 0 | .4s | 1.2s | E |
| T5 panel | scaleY / scaleX | .28 / .16 | 1 / 1 | .9s / 1.15s | 0 / .15s | E |
| T6 rear | scale / brightness | 1 / 1 | .88 / .65 | .85s | 0 | X |
| T6 front | Y | 100% | 0 | .72s | .38s | L |
| T7 cover | scale / X | .2 / ±25% | 1 / 0 | 1.5s | 0 | E |
| T7 siblings | X | 0 | ±45% | .65s | .1s | E |

## 2. Mapping

| Boundary | ID | Reason | Shared timing | Adaptation |
|---|---|---|---|---|
| Intro → Manifesto | T1 | Echo the printed barcode | Staggered edge and exit curve | A short strip of bars gives the pinned sentence room |
| Manifesto → Work | T5 | First project owns the biggest gesture | Height before width, arrival at 35% | Grow the themed panel and reel separately before the cards bend |
| Work → Craft | T6 | Hand the viewer from images to an editorial heading | Quint exit and staggered type | Recede the last sheet inside its clip as Craft rises in normal flow |
| Craft → Contact | T3 | Make reading and copying contact details easy | Veil, then eased type and body | Blend to the current palette surface |

T2 would duplicate T5. T4 would interrupt the existing character reveal. T7 needs a real object shared by both sections. No invented media or cross-page navigation.

## 3. Engineering map

- [app/motion-tokens.ts](app/motion-tokens.ts) owns the curves, times, stage depth and variant parameters.
- [app/section-transition.tsx](app/section-transition.tsx) exports TransitionStage and useSectionTransition({ from, to, variant, direction?, reduced? }). The panel function is the full T5 implementation. The other builders are edge (sequential bar lifts), recess (vertical counter-travel and Z retreat) and blend (veil and text).
- [app/portfolio.tsx](app/portfolio.tsx) binds the four movements. [app/work.tsx](app/work.tsx) keeps the existing card mesh and pin inside the sheet. [app/scroll-motion.tsx](app/scroll-motion.tsx) owns the only Lenis loop and hash navigation.
- [app/homepage.css](app/homepage.css) contains stage clipping, theme bindings and the transform-based compact header.
- [stories/Chapters.stories.tsx](stories/Chapters.stories.tsx) contains isolated two-plane scroll fixtures. Run npx storybook dev -p 6006. Scroll down for Forward and up for Back. Use the viewport toolbar to combine direction and preference with a phone width.

### T5 implementation

```ts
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
```

## 4. Motion contract

The page uses real scroll positions. No route is committed during same-document travel. One reversible timeline per boundary avoids duplicate entrance tweens. Preserve the existing letter stagger and project bend. Keep focus with the reader during passive scrolling. Move it on deliberate navigation only. Use the compact arrow on fine pointers during motion and preserve scrollbar geometry. Interactive controls retain their own cursors. Keep sound off. Reduced motion drops 3D travel and uses a short heading fade. Reduced transparency removes transition filters and the veil. No full-page blur or duplicated artwork.

| Detail | Implementation |
|---|---|
| Timing | 1200-unit normalized score. The scroll position sets elapsed time. Arrival at 35%, main exit by 70%, scrub .6, Lenis lerp .09. |
| Depth | Decorative field, incoming content and foreground heading. Use 1600px perspective on the sheet. Natural document order and the two incumbent pins stay intact. |
| Settle | 1.002 peak over eight nominal milliseconds each way. Actual visible frames depend on the scroll rate and display refresh. |
| Stagger | 40ms panel-axis offset, 18ms heading glyphs, 80ms copy lead and 60ms between items. The Manifesto keeps its separate 24-letter feather. |
| Surface | Saturation exits toward 65% and arrives from 60%. Only filter the visible file on the reel. No blur, sound or elastic easing. |
| Feedback | Pointer drift up to 6px for 400ms after arrival on hover devices. Compact pointer over open space, transparent scrollbar colors on supported desktops. |
| Navigation | Scroll upward to retrace the same timeline. The Back fixtures also model mirrored geometry. No new route, global view transition or input lock. |
| Accessibility | Fallback fades the heading in over 240ms without moving the sections. Reduced transparency disables the decorative field, saturation and incoming opacity tween. |

## Choreography

A row of short marks picks up the rhythm of the pass and gives way to the sentence. When the last letter resolves, a narrow panel opens into the first project. The final sheet withdraws just enough to make room for the Craft heading. At the end, the contour field quiets and the contact copy takes over.

## 5. Browser review

Production Next.js on local headless Edge. DevTools Protocol performance metrics and page observers sampled 1.8-second scripted scrolls into each chapter. The values below are mean requestAnimationFrame callbacks per second, not a GPU frame presentation trace. Both viewport runs used desktop hardware.

| Arrival | 1440×900 | 390×844 | Longest observed scroll task over 50 ms, desktop / mobile |
|---|---:|---:|---|
| Manifesto | 125 | 138 | 66 ms / none |
| Work | 71 | 110 | 67 ms / none |
| Craft | 61 | 98 | 78 ms / none |
| Contact | 119 | 144 | 55 ms / none |

- Pass for sampled layout stability. CLS 0 and no horizontal overflow at both sizes. The first run implicated the old collapsing nav, so the compact controls now travel via transforms.
- Pass for tested keyboard sequence. View Work focused the Work heading, Tab and Enter opened a preview, and Escape closed it. Repeated jumps left zero active stages. Switching to reduced motion removed all pin spacers and hid the decorative stages.
- Pass for visual review of all four adapted boundaries at desktop and mobile widths. Each uses a distinct variant. The pinned reveal and card bending retain their individual triggers.
- Fail for zero long tasks. Browser startup also produced tasks over 50 ms. Avoided blur and limited the project filters to visible artwork. The desktop run still showed outliers. No claim of sustained device FPS or zero forced layouts.
- Lighthouse 12, provided throttling on local Edge, before final filter scoping. Desktop performance 86, LCP 2250 ms, CLS 0, TBT 30 ms. Mobile emulation performance 97, LCP 2219 ms, CLS 0, TBT 71 ms.
- Inconclusive for LCP parity. Single-run observer readings before and after were 2616 → 2560 ms desktop and 2160 → 2232 ms mobile. Repeat on target hardware. Physical Android, native history gestures, reduced transparency and full assistive technology testing remain open.
