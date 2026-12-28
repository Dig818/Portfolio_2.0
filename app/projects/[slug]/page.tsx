import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "../data";
import { Cover, FileHeader } from "../artwork";
import "../projects.css";

type Props = { params: Promise<{ slug: string }> };

const placeholderDetails = [
  ["Role", "[Contribution]"], ["Timeline", "[Date range]"],
  ["Team", "[Collaborators]"], ["Tools", "[Stack]"],
];

// Ordered placeholders for the CMS case-study blocks.
const placeholderSections = [
  { title: "The Brief", text: "[Describe the problem, the people affected and the constraint that mattered most. What did success look like?]" },
  { title: "What I Learned", text: "[Summarize the research or feedback that changed your approach. Explain the decision it led to.]", media: [{ label: "Sitemap or user flow" }] },
  { title: "Visual Direction", text: "[Explain the palette, type choices and design principles. Connect each choice to the audience or the task.]", palette: ["#554d60", "#746a7e", "#9c93a6", "#c9c2d1"] },
  { title: "The Build", text: "[Walk through the main interaction. What did you try first, what did you change, and why?]", media: [
    { label: "Primary screen", caption: "[Explain the main screen.]" },
    { label: "Detail or mobile view", caption: "[Explain the interaction detail.]" },
  ] },
  { title: "Outcome", text: "[What shipped? Add a verified result or explain what you would improve in the next iteration.]" },
];

async function getProject({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex(project => project.slug === slug);
  if (index < 0) notFound();
  return {
    index,
    project: projects[index],
    details: placeholderDetails,
    sections: placeholderSections,
  };
}

export async function generateMetadata(props: Props) {
  const { project } = await getProject(props);
  return { title: `${project.title} | Digdarshan Khadka` };
}

export default async function CaseStudy(props: Props) {
  const { project, index, details, sections } = await getProject(props);
  return (
    <main className="files study">
      <FileHeader index={index} />
      <article>
        <div className="case-lead">
          <div className="case-intro">
            <p className="case-label">[Discipline]   /   [Year]</p>
            <h1>{project.title}</h1>
            <p>[What did you build, who was it for, and what changed for them?]</p>
          </div>
          <Cover project={project} index={index} />
        </div>
        <dl>
          {details.map(([name, value]) => (
            <div key={name}><dt className="case-label">{name}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {sections.map(section => (
          <section key={section.title}>
            <div className="case-copy"><h2>{section.title}</h2><p>{section.text}</p></div>
            {section.palette && <ul className="case-palette">
              {section.palette.map(color => <li key={color}><span style={{ backgroundColor: color }} />{color.toUpperCase()}</li>)}
            </ul>}
            {section.media && <div className="case-images">
              {section.media.map(item => (
                <figure key={item.label}>
                  <div className="case-media">{item.label}</div>
                  {"caption" in item && <figcaption>{item.caption}</figcaption>}
                </figure>
              ))}
            </div>}
          </section>
        ))}
        <nav aria-labelledby="other-projects">
          <div className="related-heading">
            <h2 id="other-projects">More work</h2>
            <Link href="/projects">All project files ↗</Link>
          </div>
          <div className="related-files">
            {projects.map((other, i) => i === index ? null : (
              <Link key={other.slug} href={`/projects/${other.slug}`}>
                <Cover project={other} index={i} />
                <span>{other.title} <span aria-hidden="true">↗</span></span>
              </Link>
            ))}
          </div>
        </nav>
      </article>
    </main>
  );
}
