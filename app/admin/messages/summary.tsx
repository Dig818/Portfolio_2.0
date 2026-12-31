import Link from "next/link";
import { requireOwner } from "../owner";

export async function MessageSummary() {
  const client = await requireOwner();
  const {data,count,error} = await client.from("contact_messages")
    .select("name,topic",{count:"exact"}).eq("is_read",false)
    .order("created_at",{ascending:false}).limit(3);
  return <section className="desk-panel">
    <h2>Messages</h2>
    {error ? <p>Inbox unavailable.</p> : count ?
      <p>{count} unread · {data.map(row=>row.name+" / "+row.topic).join(", ")}</p> :
      <p>No unread inquiries.</p>}
    <Link className="desk-row" href="/admin/messages">Open inbox <span aria-hidden>→</span></Link>
  </section>;
}
