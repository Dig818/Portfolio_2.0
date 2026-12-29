import Link from "next/link";
import { Workspace } from "../workspace";
import { records } from "./records";
import { Register } from "./register";

export default async function ProjectFiles() {
  const files = await records();
  return <Workspace current="Project Files" description="Arrange your work in the order visitors will see it."
    action={<Link className="desk-link desk-primary" href="/admin/project-files/new">Create project</Link>}>
    {files === null && <p role="alert">Project storage is unavailable. Check the migration and owner access before saving.</p>}
    <Register files={files ?? []} connected={files !== null} />
  </Workspace>;
}
