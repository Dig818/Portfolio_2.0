import "server-only";
import { requireOwner } from "../owner";
import { type RecordRow } from "../../projects/model";
import { notFound } from "next/navigation";
import { z } from "zod";

export async function records() {
  const client = await requireOwner();
  const { data, error } = await client.from("project_files").select("*").order("position");
  if (error) return null;
  if (!data.length && !(await client.rpc("portfolio_owner")).data) return null;
  return data as RecordRow[];
}

export async function loadRecord(id: string) {
  const files = await records();
  if (!files) throw new Error("Project Files unavailable");
  const index = files.findIndex(row => row.id === id);
  if (!z.uuid().safeParse(id).success || index < 0) notFound();
  return { file: files[index], index: files.slice(0, index).filter(row => row.live).length };
}
