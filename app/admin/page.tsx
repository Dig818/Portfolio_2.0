import { Suspense } from "react";
import { MessageSummary } from "./messages/summary";
import Link from "next/link";
import { liveSite } from "../site/read";
import "@fontsource-variable/outfit";
import { Ticket } from "./project-files/ticket";
import { records } from "./project-files/records";
import { Workspace } from "./workspace";
import { Cover } from "../projects/artwork";
import { projectCard } from "../projects/model";
import "../projects/projects.css";
import "./project-files/studio.css";

export default async function Admin() {
  const [files,site] = await Promise.all([records(),liveSite()]);
  const live = files?.filter(row => row.live);
  const drafts = files?.filter(row => row.has_draft).sort((a,b) => b.updated_at.localeCompare(a.updated_at));
  return (
    <Workspace current="Dashboard" description="Portfolio overview"
      action={<Link className="desk-link desk-primary" href="/admin/project-files/new">Create project</Link>}>
      <div className="ledger">
        <Link href="/admin/project-files">Published projects <strong>{live?.length ?? "—"}</strong></Link>
        <Link href="/admin/project-files">Drafts <strong>{drafts?.length ?? "—"}</strong></Link>
        <Link href="/admin/profile">Availability <strong>{site.profile.availability || "Not set"}</strong></Link>
      </div>
      <div className="desk-columns">
        <section className="desk-panel spotlight">
          <h2>Selected Work</h2>
          {live?.length ?
            <ul className="desk-files">{live.map(({id,live}, index) => live &&
              <li key={id}><Link href={"/admin/project-files/" + id}>
                <Cover project={projectCard(live,index)} index={index} />
                <span>{live.title}<small>Published · /{live.slug}</small></span><span aria-hidden>→</span>
              </Link></li>)}</ul> : <div className="empty-work">
              <Ticket />
              <p>{live ? "Work is live with three Coming Soon cards. Publish a project to replace the first one." : "Project storage is unavailable. Check the Supabase migration and owner access."}</p>
            </div>}
          {!!live?.length && <p>All published projects appear on the homepage in this order. Reorder them in Project Files.</p>}
          <Link className="desk-row" href="/admin/project-files">All project files <span aria-hidden>→</span></Link>
        </section>
        <div className="desk-side">
          <Suspense fallback={<p>Checking messages…</p>}><MessageSummary /></Suspense>
          <section className="desk-panel">
            <h2>Latest draft</h2>
            {drafts?.length ? <Link className="desk-row" href={"/admin/project-files/" + drafts[0].id}>
              Resume {drafts[0].draft.title} <span aria-hidden>→</span>
            </Link> : <p>{drafts ? "No unfinished drafts." : "Drafts unavailable."}</p>}
          </section>
          <section className="desk-panel">
            <h2>Shortcuts</h2>
            <Link className="desk-row" href="/admin/homepage">Edit homepage <span aria-hidden="true">→</span></Link>
            <Link className="desk-row" href="/admin/credentials">Education &amp; certificates <span aria-hidden="true">→</span></Link>
          </section>
        </div>
      </div>
    </Workspace>
  );
}
