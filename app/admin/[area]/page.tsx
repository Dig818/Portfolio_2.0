import { notFound } from "next/navigation";
import { requireOwner } from "../owner";
import { Workspace } from "../workspace";
import { profile, siteMetadata } from "../../content";
import { SiteEditor } from "../site/editor";
import { loadSiteEditor } from "../site/record";
import { liveSite } from "../../site/read";
import "@fontsource-variable/outfit";
import "../project-files/studio.css";
import "../site/studio.css";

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
    case "homepage": {
      const [row,site]=await Promise.all([loadSiteEditor(area),liveSite()]);
      return <Workspace current={area==="profile"?"Profile":"Homepage"}
        description={area==="profile"?"Identity, availability and contact details":"Hero, backstage pass, manifesto, craft and contact"}>
        {row ? <SiteEditor key={area} area={area} initial={{...site,[area]:row.value}} version={row.version} published={row.published} />
          : <p role="alert">Unable to read this draft. Check your connection and owner access.</p>}
      </Workspace>;
    }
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
