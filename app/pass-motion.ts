const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const rad = Math.PI / 180;

type Grab = {
  id: number; x: number; y: number; u: number; v: number;
  initial: number; last: number; moved: boolean;
};

// Coordinates are CSS pixels relative to the fixed top pin. The card rotates
// about its own top center, independently of the flip inside it.
export function suspendPass(root: HTMLElement, card: HTMLDivElement) {
  const paths = root.querySelectorAll(".pass-strap path");
  const marks = root.querySelectorAll<HTMLElement>(".pass-strap span");
  const grid = root.closest(".hero-grid")!;
  const actions = grid.querySelector(".hero-actions")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let grab: Grab | undefined;
  let suppress = false;
  let x = 0, y = 0, angle = 0, vx = 0, vy = 0, spin = 0;
  let length = 0, rest = 0, w = 0, h = 0;
  let left = 0, right = 0, top = 0, bottom = 0, limit = 0, rightTilt = 0;
  let frame = 0, last = 0;

  function paint() {
    root.style.setProperty("--dx", x + "px");
    root.style.setProperty("--dy", y + "px");
    root.style.setProperty("--tilt", angle + "rad");
    // End the ribbon inside the buckle. Lift adds slack, tension straightens it.
    const endX = x + Math.sin(angle) * 25;
    const endY = y - Math.cos(angle) * 25;
    const slack = Math.max(0, length - 25 - Math.hypot(endX, endY));
    const bow = Math.sqrt(slack * length) * (rest < 0 ? -.73 : .73);
    const cx = endX / 2 + bow, cy = endY / 2 + slack * .32;
    const ribbon = `M0 0 Q${cx} ${cy} ${endX} ${endY}`;
    paths.forEach(path => path.setAttribute("d", ribbon));
    marks.forEach((mark, i) => {
      const t = .17 + i * .3;
      const mx = 2*t*(1-t)*cx + t*t*endX;
      const my = 2*t*(1-t)*cy + t*t*endY;
      const tilt = -Math.atan2((1-2*t)*cx + t*endX, (1-2*t)*cy + t*endY);
      mark.style.transform = `translate(${mx}px,${my}px) rotate(${tilt}rad)`;
    });
  }

  function reset() {
    cancelAnimationFrame(frame);
    if (grab) {
      suppress = true;
      if (card.hasPointerCapture(grab.id)) card.releasePointerCapture(grab.id);
      grab = undefined;
    }
    const pin = root.getBoundingClientRect();
    const area = grid.getBoundingClientRect();
    const buttons = actions.getBoundingClientRect();
    const styles = getComputedStyle(root);
    rest = parseFloat(styles.getPropertyValue("--rest-angle")) * rad;
    length = parseFloat(getComputedStyle(card).top);
    w = card.offsetWidth;
    h = card.offsetHeight;
    const desktop = rest < 0;
    const origin = pin.left + pin.width / 2;
    // Reserve the action column even during a diagonal pull.
    left = (desktop ? actions.lastElementChild!.getBoundingClientRect().right + 18 : 10) - origin;
    right = document.documentElement.clientWidth - origin - 10;
    limit = desktop ? .68 : clamp((right-left-w-4)/h, .09, .36);
    // The desktop anchor sits close to the right edge. Avoid rotating the
    // ticket so far that the viewport pushes the grab point backwards.
    rightTilt = desktop ? Math.max(Math.abs(rest), (right - w/2) / (length+h)) : limit;
    top = Math.max(35, (desktop ? area.top : buttons.bottom) - pin.top + 10);
    bottom = area.bottom - pin.top - 10;
    x = -length * Math.sin(rest);
    y = length * Math.cos(rest);
    angle = rest;
    vx = vy = spin = 0;
    paint();
  }

  function constrain() {
    // Project the rotated rectangle onto the hero. Leave room for the clip.
    if (Math.abs(angle) > limit && rest > 0) spin = 0;
    angle = clamp(angle, -limit, limit);
    const s = Math.sin(angle), c = Math.cos(angle);
    const minX = left + w*c/2 + Math.max(0, h*s);
    const maxX = right - w*c/2 + Math.min(0, h*s);
    const minY = top + w*Math.abs(s)/2;
    const maxY = bottom - h*c - w*Math.abs(s)/2;
    if (rest > 0 && (x < minX || x > maxX)) {
      // A rotating corner can drive the pin sideways even with zero horizontal
      // velocity. Absorb that spin instead of feeding it into the next swing.
      if ((x < minX && spin > 0) || (x > maxX && spin < 0)) spin *= -.18;
      if ((x < minX && vx < 0) || (x > maxX && vx > 0)) vx *= -.25;
    } else if ((x < minX && vx < 0) || (x > maxX && vx > 0)) vx *= -.62;
    if ((y < minY && vy < 0) || (y > maxY && vy > 0)) vy *= -.28;
    x = clamp(x, minX, maxX);
    y = clamp(y, minY, maxY);
  }

  function step(dt: number) {
    // Gravity is biased toward the art-directed resting angle. The strap
    // supports the weight at rest and goes slack when lifted.
    const distance = Math.max(1, Math.hypot(x, y));
    const gravity = length * 23;
    const radial = (vx*x + vy*y) / distance;
    const tension = Math.max(0, gravity + (distance-length)*245 + radial*13);
    const damping = rest > 0 ? 3.2 : 1.45;
    vx -= (gravity*Math.sin(rest) + tension*x/distance + damping*vx)*dt;
    vy += (gravity*Math.cos(rest) - tension*y/distance - damping*vy)*dt;
    x += vx*dt;
    y += vy*dt;
    const target = rest + .42*(-Math.atan2(x,y)-rest);
    spin += ((target-angle)*62 - 3.8*spin)*dt;
    angle += spin*dt;
    constrain();
  }

  function tick(now: number) {
    let elapsed = clamp((now-last)/1000, 0, .05);
    last = now;
    while (elapsed > 0) {
      const dt = Math.min(elapsed, 1/120);
      step(dt);
      elapsed -= dt;
    }
    const error = Math.hypot(x+length*Math.sin(rest), y-length*Math.cos(rest),
      vx/5, vy/5, (angle-rest)*h, spin*h/8);
    if (error < .22) {
      x = -length * Math.sin(rest);
      y = length * Math.cos(rest);
      angle = rest;
      vx = vy = spin = 0;
      paint();
      return;
    }
    paint();
    frame = requestAnimationFrame(tick);
  }

  function down(e: PointerEvent) {
    if (e.target instanceof Element && e.target.closest(".pass-copy")) return;
    if (grab || !e.isPrimary || e.button !== 0) return;
    suppress = false;
    const pin = root.getBoundingClientRect();
    const dx = e.clientX-pin.left-pin.width/2-x, dy = e.clientY-pin.top-y;
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, initial: angle,
      u: dx*Math.cos(angle)+dy*Math.sin(angle), v: dy*Math.cos(angle)-dx*Math.sin(angle),
      last: e.timeStamp, moved: false };
    card.setPointerCapture(e.pointerId);
  }

  function move(e: PointerEvent) {
    if (!grab || grab.id !== e.pointerId) return;
    const dx = e.clientX-grab.x, dy = e.clientY-grab.y;
    if (!grab.moved && Math.hypot(dx,dy) < 6) return;
    if (!grab.moved) { cancelAnimationFrame(frame); vx = vy = spin = 0; }
    grab.moved = suppress = true;
    if (reduce.matches) return;
    const pin = root.getBoundingClientRect();
    const px = e.clientX-pin.left-pin.width/2, py = e.clientY-pin.top;
    const oldX = x, oldY = y, oldAngle = angle;
    const torque = (grab.u*dy - grab.v*dx) / (h*h);
    angle = grab.initial + clamp(torque * .95, -.7, .7);
    angle = clamp(angle, dx > 0 ? Math.min(-rightTilt, grab.initial) : -limit, limit);
    x = px - grab.u*Math.cos(angle) + grab.v*Math.sin(angle);
    y = py - grab.v*Math.cos(angle) - grab.u*Math.sin(angle);
    const stretch = Math.max(1, Math.hypot(x,y)/(length*1.52));
    x /= stretch;
    y /= stretch;
    constrain();
    const dt = clamp((e.timeStamp-grab.last)/1000, .008, .08);
    const weight = 1 - Math.exp(-dt*30);
    const speed = length*5;
    vx += (clamp((x-oldX)/dt,-speed,speed)-vx)*weight;
    vy += (clamp((y-oldY)/dt,-speed,speed)-vy)*weight;
    spin += (clamp((angle-oldAngle)/dt,-5,5)-spin)*weight;
    grab.last = e.timeStamp;
    paint();
  }

  function up(e: PointerEvent) {
    if (!grab || e.pointerId !== grab.id) return;
    const cancelled = e.type !== "pointerup";
    if (!cancelled && !grab.moved) move(e);
    const held = grab;
    grab = undefined;
    suppress = cancelled || held.moved;
    if (card.hasPointerCapture(e.pointerId)) card.releasePointerCapture(e.pointerId);
    if (!held.moved || reduce.matches) return;
    const decay = cancelled ? 0 : Math.exp(-Math.max(0,e.timeStamp-held.last-30)/55);
    vx *= decay; vy *= decay; spin *= decay;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function click(e: MouseEvent) {
    if (e.target instanceof Element && e.target.closest(".pass-copy")) return;
    if (suppress && e.detail > 0) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  // Remove the static server pose before measuring the unrotated anchor.
  root.style.setProperty("--tilt", "0rad");
  const observer = new ResizeObserver(reset);
  observer.observe(grid);
  observer.observe(card);
  reset();
  reduce.addEventListener("change", reset);
  window.addEventListener("resize", reset);
  card.addEventListener("pointerdown", down);
  card.addEventListener("pointermove", move);
  card.addEventListener("pointerup", up);
  card.addEventListener("pointercancel", up);
  card.addEventListener("lostpointercapture", up);
  card.addEventListener("click", click);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    reduce.removeEventListener("change", reset);
    window.removeEventListener("resize", reset);
    card.removeEventListener("pointerdown", down);
    card.removeEventListener("pointermove", move);
    card.removeEventListener("pointerup", up);
    card.removeEventListener("pointercancel", up);
    card.removeEventListener("lostpointercapture", up);
    card.removeEventListener("click", click);
  };
}
