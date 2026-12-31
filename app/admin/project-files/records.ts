import "server-only";
import { requireOwner } from "../owner";
import { type RecordRow } from "../../projects/model";
import { notFound } from "next/navigation";
import { z } from "zod";

export async function records() {
  const client = await requireOwner();
  const [{data,error},access] = await Promise.all([
    client.from("project_files").select("*").order("position"),
    client.rpc("portfolio_owner"),
  ]);
  if (error || !access.data) return null;
  // The register only displays the covers. Don't hydrate every case study.
  return (data as RecordRow[]).map(row=>({...row, draft:{...row.draft,blocks:[]},
    live:row.live ? {...row.live,blocks:[]} : null}));
}

export async function loadRecord(id: string) {
  if (!z.uuid().safeParse(id).success) notFound();
  const client = await requireOwner();
  const [selected,order]=await Promise.all([
    client.from("project_files").select("*").eq("id",id).maybeSingle(),
    client.from("project_files").select("id,slug:live->>slug").order("position"),
  ]);
  if (selected.error || order.error) throw new Error("Project Files unavailable");
  if (!selected.data) notFound();
  const index=order.data.findIndex(row=>row.id===id);
  return {file:selected.data as RecordRow,index:order.data.slice(0,index < 0 ? undefined : index).filter(row=>row.slug).length};
}
