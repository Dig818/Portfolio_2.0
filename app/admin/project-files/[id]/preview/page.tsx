import { loadRecord } from "../../records";
import { Study } from "../../../../projects/study";

export default async function Preview({params}: PageProps<"/admin/project-files/[id]/preview">) {
  const {file,index} = await loadRecord((await params).id);
  return <main className="files study">
    <p className="private-label">Private draft · Only visible to you</p>
    <Study project={file.draft} index={index} preview />
  </main>;
}
