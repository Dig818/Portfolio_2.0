"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "../owner";
import { homeSchema, profileSchema, type Area } from "../../site/model";

export async function saveContent(area:Area, version:number, action:"save"|"publish", input?:unknown) {
  const client = await requireOwner(true);
  if ((area!=="profile" && area!=="homepage") || !Number.isSafeInteger(version) || version<0 ||
      (action!=="publish" && action!=="save")) return {error:"Invalid editor request."};

  const table = client.from("site_content");
  const stale = {error:"This draft changed in another tab. Copy your edits before reloading."};
  if (action==="publish") {
    const {data,error} = await table.select("draft").eq("area",area).eq("version",version).maybeSingle();
    if (error || !data) return stale;
    input = data.draft;
  }
  const result = (area==="profile"?profileSchema:homeSchema).safeParse(input);
  if (!result.success) {
    const issue = result.error.issues[0];
    return {error:[issue.path.join(" / "),issue.message].filter(Boolean).join(" — ")};
  }
  const content = result.data;
  if ("portrait" in content) {
    for (const name of [content.portrait,content.cv].filter(Boolean)) {
      const {data,error} = await client.storage.from("profile-assets").info(name);
      if (error || !data) return {error:"Could not verify your portrait or CV. Upload it again or remove it."};
    }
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
    revalidatePath("/");
    revalidatePath("/admin");
  }
  return {version:version+1, content};
}
