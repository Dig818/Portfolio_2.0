import type { ReactNode } from "react";
import { Navigation, type Area } from "./navigation";
import { Cover } from "../projects/artwork";
import { projects } from "../projects/data";
import "../projects/projects.css";
import "./workspace.css";

export function Workspace({ current, description, action, children }: {
  current: Area; description: string; action?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="desk">
      <a className="skip-link" href="#workspace">Skip to content</a>
      <Navigation current={current} />
      <main tabIndex={-1} id="workspace">
        <div className="desk-title">
          <div><h1>{current}</h1><p>{description}</p></div>
          {action}
        </div>
        {children}
      </main>
    </div>
  );
}

export function FileList() {
  if (!projects.length) return <p>No project files to display.</p>;
  return <ul className="desk-files">
    {projects.map((project, index) => (
      <li key={project.slug}>
        <a href={`/projects/${project.slug}`} target="_blank" rel="noopener noreferrer">
          <Cover project={project} index={index} />
          <span>{project.title}<small>Placeholder</small></span>
          <span aria-hidden="true">↗</span>
          <span className="sr-only">Open public page in new tab</span>
        </a>
      </li>
    ))}
  </ul>;
}
