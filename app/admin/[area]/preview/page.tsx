import { notFound } from "next/navigation";
import { Home } from "../../../home";
import { liveSite } from "../../../site/read";
import { loadSiteEditor } from "../../site/record";

export default async function Preview({params}:{params:Promise<{area:string}>}) {
  const {area}=await params;
  if (area!=="profile" && area!=="homepage") notFound();
  const row = await loadSiteEditor(area);
  if (!row?.version) notFound();
  return <Home preview site={{...await liveSite(),[area]:row.value}} />;
}
