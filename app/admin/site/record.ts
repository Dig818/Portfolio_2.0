import "server-only";
import { requireOwner } from "../owner";
import { defaults, type Area, type Site } from "../../site/model";

export async function loadSiteEditor(area:Area) {
  const client = await requireOwner();
  const [{data,error},access]=await Promise.all([
    client.from("site_content").select("draft,version,live").eq("area",area).maybeSingle(),
    client.rpc("portfolio_owner"),
  ]);
  if (error || !access.data) return null;
  return {
    value: (data?.draft ?? defaults[area]) as Site[Area],
    version: Number(data?.version ?? 0),
    published: !!data?.live && JSON.stringify(data.draft) === JSON.stringify(data.live),
  };
}
