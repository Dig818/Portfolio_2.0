"use client";

import Link, { useLinkStatus } from "next/link";
import { useEffect, useRef } from "react";
import { logout } from "./actions";

const groups = [
  ["Workspace", ["Dashboard", "Messages", "Profile", "Homepage"]],
  ["Content", ["Project Files", "Credentials"]],
  ["Site", ["Settings"]],
] as const;

export type Area = typeof groups[number][1][number];

function PendingLink() {
  const {pending}=useLinkStatus();
  return pending ? <span role="status" className="desk-wait">Opening…</span> : null;
}

function Menu({ current, close }: { current: Area; close?: () => void }) {
  return <>
    <nav aria-label="Portfolio admin">
      {groups.map(([group, items]) => (
        <div key={group}>
          <p>{group}</p>
          {items.map(label => (
            <Link key={label} href={label === "Dashboard" ? "/admin" : "/admin/" + label.toLowerCase().replace(" ", "-")} prefetch={false}
              aria-current={current === label ? "page" : undefined} onClick={close}>
              {label}<PendingLink />
            </Link>
          ))}
        </div>
      ))}
    </nav>
    <form action={logout}><button>Sign out</button></form>
  </>;
}

function Brand() {
  return <Link href="/admin" className="desk-brand" aria-label="Portfolio admin dashboard">
    <span className="monogram" aria-hidden="true" />
    <span>Portfolio admin</span>
  </Link>;
}

export function Navigation({ current }: { current: Area }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function close() { drawer.current?.close(); }
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 56rem)");
    function resize() {
      if (desktop.matches && drawer.current?.open) {
        close();
        document.querySelector<HTMLElement>(".desk-rail [aria-current]")?.focus();
      }
    }
    desktop.addEventListener("change", resize);
    return () => desktop.removeEventListener("change", resize);
  }, []);

  return <>
    <aside className="desk-rail" data-lenis-prevent="">
      <Brand />
      <Menu current={current} />
    </aside>
    <header className="desk-bar">
      <Brand />
      <span className="desk-context">{current}</span>
      <a className="desk-link" href="/" target="_blank" rel="noopener noreferrer">
        View live site <span aria-hidden="true">↗</span><span className="sr-only"> in new tab</span>
      </a>
      <button className="desk-link" ref={trigger} aria-haspopup="dialog" aria-controls="admin-menu"
        onClick={() => drawer.current?.showModal()}>Open menu</button>
    </header>
    <dialog id="admin-menu" aria-label="Portfolio navigation" ref={drawer} data-lenis-prevent=""
      onClose={() => trigger.current?.focus()}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="desk-drawer">
        <div className="desk-bar">
          <span className="monogram" aria-hidden="true" />
          <button className="desk-link" onClick={close}>Close menu</button>
        </div>
        <Menu current={current} close={close} />
      </div>
    </dialog>
  </>;
}
