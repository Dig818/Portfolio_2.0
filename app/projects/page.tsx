import Link from "next/link";
import { published } from "./published";
import { projectCard } from "./model";
import { Cover, FileHeader } from "./artwork";
import { DirectoryList } from "./directory-list";
import "./projects.css";

import { pageMetadata } from "../site/seo";

export async function generateMetadata() {
  const projects=await published();
  return pageMetadata("/projects","Project Files",projects.slice(0,3).map(p=>p.title).join(" · "),!projects.length);
}

export default async function ProjectFiles() {
  const projects = (await published()).map((doc, i) => projectCard(doc, i));
  return (
    <main className="files directory">
      <FileHeader />
      <h1>Project Files <sup>({String(projects.length).padStart(2, "0")})</sup></h1>
      {projects.length ? <DirectoryList>
        {projects.map((project, index) => (
          <Link key={project.slug} className="directory-row" href={`/projects/${project.slug}`}>
            <Cover project={project} index={index} />
            <div>
              <h2>{project.title}</h2>
              <p className="long-teaser">{project.teaser}</p>
              <p className="short-teaser">{project.shortTeaser}</p>
            </div>
            <span className="open-file" aria-hidden="true">
              <span className="pass-barcode" /><span className="link-arrow" aria-hidden="true">↗</span>
            </span>
          </Link>
        ))}
      </DirectoryList> : <p>No projects are available right now.</p>}
    </main>
  );
}
