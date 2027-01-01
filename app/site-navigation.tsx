"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { themes, themeCookieName, type Theme } from "./themes";

const allLinks = [
  ["work", "Work"], ["craft", "Craft"], ["contact", "Hire Me"],
];

function SectionLinks({ active, close, destinations }: { destinations: string[][]; active: string; close?: () => void }) {
  return (
    <nav aria-label="Portfolio sections">
      <ul className="section-links" style={{ "--current": destinations.findIndex(([id]) => id === active) } as React.CSSProperties}>
        {destinations.map(([id, label]) => (
          <li key={id}><a href={`#${id}`} aria-current={id === active ? "location" : undefined}
            onClick={close}>{label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

type Origin = { x: number; y: number };

function ThemePicker({ theme, onChange, id, desktop = false }: {
  theme: Theme;
  onChange: (theme: Theme, origin?: Origin) => void;
  id: string;
  desktop?: boolean;
}) {
  const pointer = useRef<Origin | null>(null);
  const selected = themes.find((entry) => entry.id === theme);
  const picker = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!desktop) return;
    function dismiss(event: Event) {
      const menu = picker.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [desktop]);

  return (
    <details className="theme-picker" ref={picker}
      onKeyDown={desktop ? (event) => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus({ preventScroll: true });
        }
      } : undefined}>
      <summary>
        <svg className="theme-sun" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="5" fill="var(--palette-accent)" />
          <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.2 2.2m11.2 11.2 2.2 2.2M4.2 19.8l2.2-2.2M17.6 6.4l2.2-2.2"
            stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className={desktop ? "sr-only" : undefined}>Theme</span>
        <span className={desktop ? "sr-only" : "theme-current"}>{selected?.label}</span>
        {!desktop && <span className="theme-expand" aria-hidden="true" />}
      </summary>
      <fieldset aria-label="Color theme" className="theme-options"
        onKeyDownCapture={() => { pointer.current = null; }}
        onClickCapture={event => {
          // A label forwards a second click to its hidden radio, sometimes at (0, 0).
          if (!(event.target instanceof HTMLInputElement)) {
            pointer.current = event.detail ? { x: event.clientX, y: event.clientY } : null;
          }
        }}>
        {themes.map(({ id: value, label }) => (
          <label key={value} className="theme-choice">
            <input className="sr-only" type="radio" name={id} value={value}
              checked={theme === value} onChange={event => {
                const click = event.nativeEvent;
                const point = pointer.current;
                pointer.current = null;
                if (click instanceof MouseEvent && click.detail) {
                  onChange(value, point ?? { x: click.clientX, y: click.clientY });
                } else {
                  const rect = event.currentTarget.labels?.[0]?.getBoundingClientRect();
                  onChange(value, rect && { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
                }
              }} />
            <span className="theme-dot" data-theme={value} aria-hidden="true" />
            <span className={desktop ? "theme-name" : "sr-only"}>{label}</span>
          </label>
        ))}
      </fieldset>
    </details>
  );
}

export function SiteNavigation({ initialTheme, hasWork }: { initialTheme: Theme; hasWork: boolean }) {
  const destinations = hasWork ? allLinks : allLinks.slice(1);
  const [theme, setTheme] = useState(initialTheme);
  const [active, setActive] = useState("");
  const [compact, setCompact] = useState(false);
  useGSAP(() => {
    const bars = document.querySelectorAll<HTMLElement>(".nav-progress");
    const sections = destinations.map(([id]) => document.getElementById(id)!);
    const headers = document.querySelectorAll<HTMLElement>(".top-bar, .mobile-header");
    const voucher = document.querySelector<HTMLElement>(".momo");
    let release = Infinity;
    let height = 0;
    let shift = 0;
    let thresholds: number[] = [];
    let bottom = Infinity;
    let currentId: string | undefined;
    let compactState: boolean | undefined;

    function update(trigger?: ScrollTrigger) {
      if (trigger) {
        for (const bar of bars) bar.style.transform = "scaleX(" + trigger.progress + ")";
      }
      const position = window.scrollY;
      const nextShift = Math.min(height, Math.max(0, position - release));
      if (shift !== nextShift) {
        shift = nextShift;
        headers.forEach(header => header.style.setProperty("--nav-lift", `-${shift}px`));
      }
      const nextCompact = position > 6;
      if (nextCompact !== compactState) {
        compactState = nextCompact;
        setCompact(nextCompact);
      }
      const index = thresholds.findLastIndex(top => position >= top);
      const nextId = position >= bottom ? "contact" : sections[index]?.id ?? "";
      if (currentId !== nextId) {
        currentId = nextId;
        setActive(nextId);
      }
    }

    // Measure after pins, disclosures and form changes, outside the scroll loop.
    function measure() {
      const offset = window.scrollY - innerHeight * .35;
      thresholds = sections.map(section => section.getBoundingClientRect().top + offset);
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      bottom = maxScroll - 2;
      if (voucher) {
        height = Math.max(...Array.from(headers, header => header.offsetHeight));
        const edge = voucher.getBoundingClientRect().top + window.scrollY - height - 20;
        // Only release on screens that need it. Never leave half a pill at the scroll limit.
        release = edge < maxScroll ? Math.min(edge, maxScroll - height) : Infinity;
      }
      update();
    }

    ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: measure, refreshPriority: -2 });
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    measure();
    if (voucher) resize.observe(voucher);
    headers.forEach(header => resize.observe(header));
    return () => {
      resize.disconnect();
      headers.forEach(header => header.style.removeProperty("--nav-lift"));
    };
  }, { dependencies: [hasWork], revertOnUpdate: true });
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeForDesktop = () => {
      if (desktop.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeForDesktop);
    return () => desktop.removeEventListener("change", closeForDesktop);
  }, []);

  const cancelReveal = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelReveal.current?.(), []);

  function changeTheme(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${themeCookieName}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  }

  function revealTheme(next: Theme, origin?: Origin) {
    cancelReveal.current?.();
    const root = document.documentElement;
    if (root.dataset.theme === next) return;
    if (typeof document.startViewTransition !== "function" ||
        !window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches ||
        !window.CSS?.supports("clip-path", "circle(1px at 0px 0px)")) {
      changeTheme(next);
      return;
    }

    const { x, y } = origin ?? { x: innerWidth / 2, y: innerHeight / 2 };
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    let applied = false;
    function apply() {
      // A skipped transition can still invoke its update callback later.
      if (applied) return;
      applied = true;
      flushSync(() => changeTheme(next));
    }

    // The old root snapshot is static while Lenis and pinned timelines keep moving.
    // Finish the ripple early if the viewport moves away from the captured frame.
    const capturedY = window.scrollY;
    function onScroll() {
      if (Math.abs(window.scrollY - capturedY) > 16) cancel();
    }
    let transition: ViewTransition;
    function finish() {
      if (cancelReveal.current !== cancel) return;
      cancelReveal.current = null;
      window.removeEventListener("resize", cancel);
      window.removeEventListener("scroll", onScroll);
      root.removeAttribute("data-theme-reveal");
      root.style.removeProperty("--reveal-origin");
      root.style.removeProperty("--reveal-radius");
    }
    function cancel() {
      transition.skipTransition();
      finish();
      apply();
    }
    root.style.setProperty("--reveal-origin", `${x}px ${y}px`);
    root.style.setProperty("--reveal-radius", `${Math.ceil(radius)}px`);
    root.setAttribute("data-theme-reveal", "");
    cancelReveal.current = cancel;
    try {
      transition = document.startViewTransition(apply);
      window.addEventListener("resize", cancel);
      window.addEventListener("scroll", onScroll, { passive: true });
      transition.ready.catch(() => {});
      transition.finished.then(finish, finish);
    } catch {
      finish();
      apply();
    }
  }

  return (
    <>
      <header className="top-bar" data-compact={compact}>
        <div className="nav-pill">
        <span className="nav-progress" aria-hidden="true" />
        <a href="#intro" className="monogram" aria-label="DK, introduction"></a>
        <SectionLinks destinations={destinations} active={active} />
        <ThemePicker id="desktop-theme" theme={theme} onChange={revealTheme} desktop />
        </div>
      </header>
      <header className="mobile-header" data-compact={compact}>
        <span className="nav-progress" aria-hidden="true" />
        <a href="#intro" className="monogram" aria-label="DK, introduction"></a>
        <button className="menu-toggle" type="button" aria-label="Open menu"
          aria-haspopup="dialog" aria-controls="mobile-menu" onClick={() => dialog.current?.showModal()}>
          <span className="hamburger" aria-hidden="true" />
        </button>
      </header>
      <dialog id="mobile-menu" ref={dialog} className="mobile-menu" aria-label="Navigation menu">
        <div className="mobile-menu-header">
          <span className="monogram" aria-hidden="true" />
          <button className="menu-toggle" type="button" aria-label="Close menu"
            onClick={() => dialog.current?.close()}>
            <span className="close-mark" aria-hidden="true" />
          </button>
        </div>
        <div className="mobile-menu-content" data-lenis-prevent="">
          <SectionLinks destinations={destinations} active={active} close={() => dialog.current?.close()} />
          <ThemePicker id="mobile-theme" theme={theme} onChange={revealTheme} />
        </div>
      </dialog>
    </>
  );
}
