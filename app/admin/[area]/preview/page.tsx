import Image from "next/image";
import { profileURL } from "../../../site/paths";
import { notFound } from "next/navigation";
import { Home } from "../../../home";
import { liveSite } from "../../../site/read";
import { loadSiteEditor } from "../../site/record";

export default async function Preview({params}:{params:Promise<{area:string}>}) {
  const {area}=await params;
  if (area!=="profile" && area!=="homepage" && area!=="credentials" && area!=="settings") notFound();
  const row = await loadSiteEditor(area);
  if (!row?.version) notFound();
  if (area==="settings" && "title" in row.value) {
    const {title,description,image}=row.value;
    return <main className="chapter" style={{padding:"8vw",overflowWrap:"anywhere"}}>
      <p>Search preview · digdarshankhadka.com.np</p>
      <h1 style={{fontSize:"2rem"}}>{title}</h1><p>{description}</p>
      {image && <Image unoptimized src={profileURL(image,true)} width={1200} height={630} alt="Social sharing preview" />}
    </main>;
  }
  return <Home preview site={{...await liveSite(),[area]:row.value}} />;
}
