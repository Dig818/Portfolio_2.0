import Link from "next/link";
import { Workspace } from "../../workspace";
import { Editor } from "../editor";
import { loadRecord, records } from "../records";

export default async function Edit({params}: PageProps<"/admin/project-files/[id]">) {
  const {id} = await params;
  const current = id === "new" ? null : await loadRecord(id);
  const index = current?.index ?? (await records())?.filter(row => row.live).length ?? 0;
  return <Workspace current="Project Files" title={current ? "Edit project" : "New project"}
    description={current?.file.live ? "Changes stay private until you publish again." : "Only you can see this draft."}
    action={<Link href="/admin/project-files" className="desk-link">← Project Files</Link>}>
    <Editor index={index} key={id} initial={current?.file ?? null} />
  </Workspace>;
}
