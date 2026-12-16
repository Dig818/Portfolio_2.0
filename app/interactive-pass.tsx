"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

// Serializable content boundary for the future published CMS record.
export const passContent = {
  name: "Digdarshan Khadka",
  role: "UI/UX Designer & Web Developer",
  location: "Kathmandu, Nepal",
  tools: ["Figma", "React", "Next.js", "Tailwind CSS"],
  availability: ["Open to job opportunities", "Available for freelance projects"],
};

export function InteractivePass() {
  const assembly = useRef<HTMLDivElement>(null);
  const rotor = useRef<HTMLDivElement>(null);
  const reduced = useRef(false);
  const motion = useRef({ angle: 0, velocity: 0, frame: 0, time: 0, min: -3, max: 3 });
  const gesture = useRef<{ id: number; x: number; y: number; angle: number; last: number; active: boolean } | null>(null);
  const [back, setBack] = useState(false);

  function paint() {
    assembly.current?.style.setProperty("--swing", motion.current.angle + "deg");
  }
  function stop() {
    cancelAnimationFrame(motion.current.frame);
    motion.current.frame = 0;
  }
  function settle(time: number) {
    const m = motion.current;
    const dt = Math.min((time - m.time) / 1000, 1 / 30);
    m.time = time;
    // Gravity toward the resting pose, angular release velocity and viscous damping.
    m.velocity += (-20 * Math.sin(m.angle * Math.PI / 180) * 180 / Math.PI - 3.2 * m.velocity) * dt;
    m.angle += m.velocity * dt;
    if (m.angle < m.min || m.angle > m.max) {
      m.angle = Math.max(m.min, Math.min(m.max, m.angle));
      m.velocity *= -0.2;
    }
    paint();
    if (Math.abs(m.angle) + Math.abs(m.velocity) > 0.02 && !reduced.current)
      m.frame = requestAnimationFrame(settle);
    else { m.angle = 0; m.velocity = 0; m.frame = 0; paint(); }
  }
  useEffect(() => {
    const state = motion.current;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const reset = () => {
      reduced.current = query.matches;
      cancelAnimationFrame(state.frame);
      motion.current.angle = 0;
      motion.current.velocity = 0;
      gesture.current = null;
      assembly.current?.style.setProperty("--swing", "0deg");
    };
    query.addEventListener("change", reset);
    window.addEventListener("resize", reset);
    reset();
    return () => {
      cancelAnimationFrame(state.frame);
      query.removeEventListener("change", reset);
      window.removeEventListener("resize", reset);
    };
  }, []);

  function down(e: PointerEvent<HTMLDivElement>) {
    if (reduced.current || !e.isPrimary || e.button !== 0) return;
    stop();
    const m = motion.current;
    const box = e.currentTarget.getBoundingClientRect();
    const desktop = innerWidth >= 1024;
    const left = desktop ? document.querySelector(".hero-copy")!.getBoundingClientRect().right + 12 : 12;
    const travel = assembly.current!.offsetHeight * Math.PI / 180;
    // Conservative swept envelope, including perspective expansion during a flip.
    m.min = Math.max(-8, m.angle - Math.max(0, innerWidth - 14 - box.right) / travel);
    m.max = Math.min(8, m.angle + Math.max(0, box.left - left) / travel);
    m.velocity = 0;
    gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, angle: m.angle, last: e.timeStamp, active: false };
    if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.active) {
      if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) { release(e); return; }
      if (Math.abs(dx) < 6) return;
      g.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const m = motion.current;
    const length = assembly.current!.offsetHeight * 0.7;
    const angle = Math.max(m.min, Math.min(m.max, g.angle - dx / length * 180 / Math.PI));
    const dt = Math.max(0.008, (e.timeStamp - g.last) / 1000);
    m.velocity = Math.max(-60, Math.min(60, (angle - m.angle) / dt));
    m.angle = angle;
    g.last = e.timeStamp;
    paint();
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (e.type === "pointercancel" || e.timeStamp - g.last > 100) motion.current.velocity = 0;
    motion.current.time = performance.now();
    motion.current.frame = requestAnimationFrame(settle);
  }

  return (
    <div className="pass-stage interactive-pass">
      <div className="pass-assembly" ref={assembly}>
        <div className="pass-strap" aria-hidden="true"><span /><span /><span /></div>
        <div className="pass-buckle" aria-hidden="true" />
        <div className="pass-clip" aria-hidden="true" />
        <div className="pass-perspective" onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
          <div className="pass-rotor" ref={rotor} data-back={back}>
            <div className="pass-card pass-front" id="pass-front" inert={back} aria-hidden={back}>
              <div className="pass-slot" aria-hidden="true" />
              <div className="pass-identity" aria-hidden="true"><span className="pass-brand" /><div className="pass-portrait" /></div>
              <div className="pass-name">{passContent.name}</div>
              <div className="pass-role">{passContent.role}</div>
              <div className="pass-stub" aria-hidden="true"><span className="pass-barcode" /><span>PASS</span></div>
            </div>
            <div className="pass-card pass-back" id="pass-back" inert={!back} aria-hidden={!back}>
              <div className="pass-slot" aria-hidden="true" />
              <p>Based in</p><h2>{passContent.location}</h2>
              <div className="pass-back-tools"><h3>Tools</h3><p>{passContent.tools.join(" · ")}</p></div>
              <div className="pass-availability">{passContent.availability.map(line => <p key={line}>{line}</p>)}</div>
              <button disabled className="pass-contact">Get in Touch</button>
              <div className="pass-stub" aria-hidden="true"><span className="pass-barcode" /><span>PASS</span></div>
            </div>
            <div className="pass-edge pass-edge-left" aria-hidden="true" />
            <div className="pass-edge pass-edge-right" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="pass-controls">
        <button type="button" aria-controls="pass-front pass-back" aria-pressed={back} onClick={() => setBack(value => !value)}>Flip pass <span aria-hidden="true">↻</span></button>
        <span className="sr-only" role="status">{back ? "Back of pass shown" : "Front of pass shown"}</span>
        <span className="pass-drag-hint">Drag sideways to swing</span>
      </div>
    </div>
  );
}
