import { projects } from "../../projects/data";
import { notFound } from "next/navigation";
import { requireOwner } from "../owner";
import { FileList, Workspace } from "../workspace";
import { disciplines, labels, passContent, profile, role, siteMetadata, statement } from "../../content";

function Details({ entries }: { entries: [string, string][] }) {
  return <dl className="desk-details">
    {entries.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value || "Not set"}</dd></div>)}
  </dl>;
}

type Props = { params: Promise<{ area: string }> };

export default async function Section({ params }: Props) {
  await requireOwner();
  const { area } = await params;
  switch (area) {
    case "profile":
      return <Workspace current="Profile" description="Public identity and contact details · Read only">
        <Details entries={[
          ["Name", passContent.name], ["Role", role], ["Availability", passContent.availability],
          ["Introduction", profile.intro], ["Behind the screen", profile.story],
          ["Public email", profile.email], ["LinkedIn", profile.linkedIn],
        ]} />
      </Workspace>;
    case "homepage":
      return <Workspace current="Homepage" description="Current homepage content · Read only">
        <Details entries={[
          ["Hero", role], ["Backstage pass", passContent.focus],
          ["Pass tools", passContent.tools.join(", ")], ["Technology strip", labels.join(", ")],
          ["Manifesto", statement], ...disciplines.map(([name, description]): [string, string] => [name, description]),
        ]} />
      </Workspace>;
    case "project-files":
      return <Workspace current="Project Files" description="Open a placeholder to review its public case study."
        action={projects.length > 0 && <a className="desk-link" href="/projects" target="_blank" rel="noopener noreferrer">
          View directory <span aria-hidden="true">↗</span><span className="sr-only"> in new tab</span>
        </a>}>
        <div className="desk-panel"><h2>Directory</h2><FileList /></div>
        <div className="desk-panel"><h2>Drafts</h2><p>Drafts and publishing are not connected yet.</p></div>
      </Workspace>;
    case "credentials":
      return <Workspace current="Credentials" description="Education and certificates · Read only">
        <Details entries={[["Qualification", profile.qualification], ["Institution", profile.college],
          ["Certificates", "No certificates on display."]]} />
      </Workspace>;
    case "settings":
      return <Workspace current="Settings" description="Site metadata and account access · Read only">
        <Details entries={[["Site title", siteMetadata.title], ["Description", siteMetadata.description],
          ["Account access", "Owner only"], ["Two-factor verification", "Verified for this session"]]} />
      </Workspace>;
    default:
      notFound();
  }
}
