import type { ReactNode } from "react";
import { Navigation, type Area } from "./navigation";
import "./workspace.css";

export function Workspace({ current, description, action, title, children }: {
  current: Area; description: string; action?: ReactNode; title?: string; children: ReactNode;
}) {
  return (
    <div className="desk">
      <a className="skip-link" href="#workspace">Skip to content</a>
      <Navigation current={current} />
      <main tabIndex={-1} id="workspace">
        <div className="desk-title">
          <div><h1>{title ?? current}</h1><p>{description}</p></div>
          {action}
        </div>
        {children}
      </main>
    </div>
  );
}
