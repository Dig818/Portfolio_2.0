import { notFound } from "next/navigation";
import { requireOwner } from "../owner";
import { Workspace } from "../workspace";
import { Account } from "../site/account";
import { indexable } from "../../site/seo";
import { SiteEditor } from "../site/editor";
import { loadSiteEditor } from "../site/record";
import { liveSite } from "../../site/read";
import "@fontsource-variable/outfit";
import "../project-files/studio.css";
import "../site/studio.css";

const sections = {
  profile:["Profile","Identity, availability and contact details"],
  homepage:["Homepage","Hero, backstage pass, manifesto, craft and contact"],
  credentials:["Credentials","Education and certificates in the About disclosure"],
  settings:["Settings","Search appearance, social sharing and private account access"],
} as const;

type Props = { params: Promise<{ area: string }> };

export default async function Section({ params }: Props) {
  await requireOwner();
  const { area } = await params;
  if (area!=="profile" && area!=="homepage" && area!=="credentials" && area!=="settings") notFound();
  const [row,site]=await Promise.all([loadSiteEditor(area),liveSite()]);
  const [current,description]=sections[area];
  return <Workspace current={current} description={description}>
    {area==="settings" && <Account indexing={await indexable()} />}
    {row ? <SiteEditor key={area} area={area} initial={{...site,[area]:row.value}} version={row.version} published={row.published} />
      : <p role="alert">Unable to read this draft. Check your connection and owner access.</p>}
  </Workspace>;
}
