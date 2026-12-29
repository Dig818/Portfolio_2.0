import Link from "next/link";
import { passContent } from "../content";
import { projects } from "../projects/data";
import { requireOwner } from "./owner";
import { FileList, Workspace } from "./workspace";

export default async function Admin() {
  await requireOwner();
  return (
    <Workspace current="Dashboard" description="A read-only overview of your portfolio."
      action={<Link className="desk-link desk-primary" href="/admin/project-files">Project Files</Link>}>
      <dl className="desk-stats">
        <div><dt>Project placeholders</dt><dd>{projects.length}</dd></div>
        {["Published projects", "Drafts"].map(label => (
          <div key={label}><dt>{label}</dt><dd>
            <span aria-hidden="true">—</span><span className="sr-only">Unavailable</span>
          </dd></div>
        ))}
      </dl>
      <p>Published and draft counts will appear once project storage is connected.</p>
      <div className="desk-columns">
        <section className="desk-panel">
          <h2>Selected Work</h2>
          <FileList />
        </section>
        <div className="desk-side">
          <section className="desk-panel">
            <h2>Availability</h2>
            <p className="desk-status">{passContent.availability || "Not set"}</p>
            <Link className="desk-link" href="/admin/profile">View profile</Link>
          </section>
          <section className="desk-panel">
            <h2>Shortcuts</h2>
            <Link className="desk-row" href="/admin/homepage">Review homepage <span aria-hidden="true">→</span></Link>
            <Link className="desk-row" href="/admin/credentials">Education &amp; certificates <span aria-hidden="true">→</span></Link>
          </section>
        </div>
      </div>
    </Workspace>
  );
}
