"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "../owner";
import { areas, type Area } from "../../site/model";

export async function saveContent(area:Area, version:number, action:"save"|"publish", input?:unknown) {
  const client = await requireOwner(true);
  if ((typeof area!=="string" || !Object.hasOwn(areas,area)) || !Number.isSafeInteger(version) || version<0 ||
      (action!=="publish" && action!=="save")) return {error:"Invalid editor request."};

  const table = client.from("site_content");
  const stale = {error:"This draft changed in another tab. Copy your edits before reloading."};
  if (action==="publish") {
    const {data,error} = await table.select("draft").eq("area",area).eq("version",version).maybeSingle();
    if (error || !data) return stale;
    input = data.draft;
  }
  const result = areas[area].safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    const [group,index,key]=issue.path;
    if (group==="entries" && typeof index==="number" && input && typeof input==="object" &&
        "entries" in input && Array.isArray(input.entries)) {
      const kind=input.entries[index]?.kind;
      const position=input.entries.slice(0,index+1).filter(row=>row?.kind===kind).length;
      const label=kind==="education"?"Education":"Certificate";
      const field=key==="url"?"Enter a valid HTTPS verification link.":
        key==="title"?"Check the title.":key==="issuer"?"Check the institution or issuer.":issue.message;
      return {error:label+" "+position+" — "+field};
    }
    return {error:[issue.path.join(" / "),issue.message].filter(Boolean).join(" — ")};
  }
  const content = result.data;
  const files = "portrait" in content ? [content.portrait,content.cv] :
    "entries" in content ? content.entries.map(row=>row.document) :
    "image" in content ? [content.image] : [];
  for (const name of new Set(files.filter(Boolean))) {
    const {data,error} = await client.storage.from("profile-assets").info(name);
    if (error || !data) return {error:"Could not verify an attached file. Upload it again or remove it."};
  }
  const mutation = version === 0
    ? table.insert({area,draft:content})
    : table.update({[action==="publish"?"live":"draft"]:content, version:version+1})
        .eq("area",area).eq("version",version);
  const {data,error} = await mutation.select("version").maybeSingle();
  if (error?.code==="23505" || (!data && !error)) return stale;
  if (error) return {error:"Unable to save. Check your connection and try again."};
  revalidatePath("/admin/"+area);
  if (action==="publish") {
    revalidatePath("/", "layout");
    revalidatePath("/admin");
  }
  return {version:version+1, content};
}
