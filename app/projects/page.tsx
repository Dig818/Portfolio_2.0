import Link from "next/link";
import { projects } from "./data";
import { Cover, FileHeader } from "./artwork";
import { DirectoryList } from "./directory-list";
import "./projects.css";

export const metadata = { title: "Project Files | Digdarshan Khadka" };

export default function ProjectFiles() {
  return (
    <main className="files directory">
      <FileHeader />
      <h1>Project Files <sup>({String(projects.length).padStart(2, "0")})</sup></h1>
      <DirectoryList>
        {projects.map((project, index) => (
          <Link key={project.slug} className="directory-row" href={`/projects/${project.slug}`}>
            <Cover project={project} index={index} />
            <div>
              <h2>{project.title}</h2>
              <p className="long-teaser">{project.teaser}</p>
              <p className="short-teaser">{project.shortTeaser}</p>
            </div>
            <span className="open-file" aria-hidden="true">
              <span className="pass-barcode" />↗
            </span>
          </Link>
        ))}
      </DirectoryList>
    </main>
  );
}
