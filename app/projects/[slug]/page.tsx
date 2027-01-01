import { pageMetadata } from "../../site/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { published } from "../published";
import { projectCard } from "../model";
import { Cover, FileHeader } from "../artwork";
import { Study } from "../study";
import "../projects.css";

type Props = { params: Promise<{ slug: string }> };

async function getProject({ params }: Props) {
  const { slug } = await params;
  const projects = await published();
  const index = projects.findIndex(project => project.slug === slug);
  if (index < 0) notFound();
  return { projects, project: projects[index], index };
}

export async function generateMetadata(props: Props) {
  const { project } = await getProject(props);
  return pageMetadata("/projects/"+project.slug,project.title,project.teaser);
}

export default async function CaseStudy(props: Props) {
  const { project, index, projects } = await getProject(props);
  return <main className="files study">
    <FileHeader study />
    <Study project={project} index={index}>
      {projects.length > 1 && <nav aria-labelledby="other-projects">
        <div className="related-heading">
          <h2 id="other-projects">More work</h2>
          <Link href="/projects">All project files <span className="link-arrow" aria-hidden="true">↗</span></Link>
        </div>
        <div className="related-files">
          {projects.map((other, i) => i === index ? null : (
            <Link key={other.slug} href={`/projects/${other.slug}`}>
              <Cover project={projectCard(other,i)} index={i} />
              <span>{other.title} <span className="link-arrow" aria-hidden="true">↗</span></span>
            </Link>
          ))}
        </div>
      </nav>}
    </Study>
  </main>;
}
