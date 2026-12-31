"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "../owner";
import { mediaFiles, publishError, schema, visibleDraft, type Document } from "../../projects/model";

type Result = { error: string } | { id: string; version: number };
const command = z.enum(["save", "publish", "unpublish", "delete", "up", "down"]);

export async function changeProject(action: z.infer<typeof command>, id: string, version: number, input?: Document): Promise<Result> {
  const client = await requireOwner(true);
  if (!command.safeParse(action).success || !z.uuid().safeParse(id).success || !Number.isSafeInteger(version) || version < 0)
    return { error: "Invalid project or revision." };

  if (action === "up" || action === "down") {
    const { error } = await client.rpc("move_project", { file_id: id, direction: action === "up" ? -1 : 1 });
    if (error) return { error: "Could not move the project. Refresh the list and try again." };
  } else {
    const changes: Record<string, unknown> = { version: version + 1, updated_at: new Date().toISOString() };
    if (action === "save" || action === "publish") {
      if (action === "publish") {
        if (!version) return { error: "Save your draft first." };
        // Publish the exact revision that was available in the private preview.
        const {data,error} = await client.from("project_files").select("draft")
          .eq("id",id).eq("version",version).maybeSingle();
        if (error || !data) return {error:"Could not load this revision. Refresh the project and try again."};
        input = data.draft;
      }
      const result = schema.safeParse(input);
      if (!result.success) {
        const issue = result.error.issues[0];
        return { error: issue.path.join(" / ") + " — " + issue.message };
      }
      const draft = result.data;
      changes.draft = draft;
      changes.has_draft = action === "save";
      if (action === "publish") {
        const live = visibleDraft(draft);
        const error = publishError(draft);
        if (error) return { error };
        const assets = mediaFiles(live);
        changes.live = { ...live, assets };
      }
      const files = mediaFiles(draft);
      if (files.length > 60) return { error: "Use at most 60 media files per project." };
      // A filename alone is not proof that the upload succeeded.
      for (let i = 0; i < files.length; i += 6) {
        const results = await Promise.all(files.slice(i, i + 6).map(name => client.storage.from("project-files").info(name)));
        if (results.some(r => !r.data || r.error)) return { error: "A media file is unavailable. Upload it again or remove it." };
      }
    }
    if (action === "unpublish") Object.assign(changes, { live: null, has_draft: true });

    const table = client.from("project_files");
    const mutation = action === "delete" ? table.delete().eq("id", id).eq("version", version)
      : version === 0 && action === "save" ? table.insert({ id, draft: changes.draft })
      : table.update(changes).eq("id", id).eq("version", version);
    const { error, data } = await mutation.select("id").maybeSingle();
    if (error?.code === "23505") return { error: "This project URL is already in use. Choose another slug." };
    if (error) return { error: "Could not write to Project Files. Check your connection and database setup, then retry." };
    if (!data) return { error: "This file changed in another tab. Copy your edits before reloading." };
  }
  revalidatePath("/admin", "layout");
  if (action !== "save") {
    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/projects/[slug]", "page");
  }
  return { id, version: version + 1 };
}
