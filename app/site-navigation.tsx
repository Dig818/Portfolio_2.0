"use client";

import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { themes, themeCookieName, type Theme } from "./themes";

const destinations = [
  ["intro", "Intro"], ["featured-project", "Work"], ["about", "About"],
  ["journey", "Journey"], ["contact", "Hire Me"],
];

function SectionLinks({ active, close }: { active: string; close?: () => void }) {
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

function ThemePicker({ theme, onChange, id, desktop = false }: {
  theme: Theme;
  onChange: (theme: Theme) => void;
  id: string;
  desktop?: boolean;
}) {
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
          event.currentTarget.querySelector("summary")?.focus();
        }
      } : undefined}>
      <summary>
        <span className="theme-dot bg-accent" aria-hidden="true" />
        <span className={desktop ? "sr-only" : undefined}>Theme</span>
        <span className={desktop ? "desktop-current" : "theme-current"}>{selected?.label}</span>
        <span className="theme-expand" aria-hidden="true" />
      </summary>
      <fieldset aria-label="Color theme" className="theme-options">
        {themes.map(({ id: value, label, swatch }) => (
          <label key={value} className="theme-choice">
            <input className="sr-only" type="radio" name={id} value={value}
              checked={theme === value} onChange={() => onChange(value)} />
            <span className="theme-dot" style={{ backgroundColor: swatch }} aria-hidden="true" />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
    </details>
  );
}

export function SiteNavigation({ initialTheme }: { initialTheme: Theme }) {
  const [theme, setTheme] = useState(initialTheme);
  const [active, setActive] = useState("intro");
  const [compact, setCompact] = useState(false);
  useGSAP(() => {
    const sections = destinations.map(([id]) => document.getElementById(id)!);
    const timeline = document.querySelector<HTMLElement>(".timeline")!;
    function update() {
      setCompact(scrollY > 64);
      const current = sections.filter(el => el.getBoundingClientRect().top <= innerHeight * .35).pop();
      setActive(innerHeight + scrollY >= document.documentElement.scrollHeight - 2 ? "contact" : current?.id ?? "intro");
      const box = timeline.getBoundingClientRect();
      const progress = (innerHeight * .6 - box.top) / box.height;
      timeline.style.setProperty("--progress", Math.max(0, Math.min(1, progress)) + "");
      Array.from(timeline.children).forEach(item =>
        item.classList.toggle("reached", item.getBoundingClientRect().top <= innerHeight * .6));
    }
    ScrollTrigger.create({ start: 0, end: "max", onUpdate: update, onRefresh: update });
    update();
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeForDesktop = () => {
      if (desktop.matches) dialog.current?.close();
    };
    desktop.addEventListener("change", closeForDesktop);
    return () => desktop.removeEventListener("change", closeForDesktop);
  }, []);

  function changeTheme(next: Theme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${themeCookieName}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  }

  return (
    <>
      <header className="top-bar" data-compact={compact}>
        <div className="nav-pill">
        <a href="#intro" className="monogram" aria-label="DK, introduction"></a>
        <SectionLinks active={active} />
        <ThemePicker id="desktop-theme" theme={theme} onChange={changeTheme} desktop />
        </div>
      </header>
      <header className="mobile-header" data-compact={compact}>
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
          <SectionLinks active={active} close={() => dialog.current?.close()} />
          <ThemePicker id="mobile-theme" theme={theme} onChange={changeTheme} />
        </div>
      </dialog>
    </>
  );
}
