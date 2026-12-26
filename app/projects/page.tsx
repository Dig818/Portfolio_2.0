import Link from "next/link";
import Image from "next/image";
import { projects } from "./data";
import "./projects.css";

export const metadata = { title: "Project Files | Digdarshan Khadka" };

export default function ProjectFiles() {
  return (
    <main className="files directory">
      <Link href="/" className="file-action">← Home</Link>
      <header>
        <h1>Project Files</h1>
        <span>({String(projects.length).padStart(2, "0")})</span>
      </header>
      <ul>
        {projects.map(project => (
          <li key={project.slug}>
            <Link className="directory-row" href={`/projects/${project.slug}`}>
              <span className="file-thumbnail">
                {project.image && <Image src={project.image} fill sizes="171px" alt={project.alt ?? ""} />}
              </span>
              <div>
                <h2>{project.title}</h2>
                <p className="long-teaser">{project.teaser}</p>
                <p className="short-teaser">{project.shortTeaser}</p>
              </div>
              <span className="open-file">Open file ↗</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
