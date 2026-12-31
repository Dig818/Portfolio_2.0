import Link from "next/link";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireOwner } from "../owner";
import { Workspace } from "../workspace";
import { emailConfigured } from "../../api/contact/smtp";
import "./messages.css";

async function mark(id:string,read:boolean) {
  "use server";
  const client = await requireOwner(true);
  const {error} = await client.from("contact_messages").update({is_read:z.boolean().parse(read)})
    .eq("id",z.uuid().parse(id)).select("id").single();
  if (error) throw new Error("Could not update the message. Please try again.");
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

const delivery = {pending:"Email pending", accepted:"Email accepted", failed:"Email failed", disabled:"Inbox only"};
const date = new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kathmandu",dateStyle:"medium",timeStyle:"short"});
const size = 15;

export default async function Messages({searchParams}:PageProps<"/admin/messages">) {
  const client = await requireOwner();
  const page = z.coerce.number().int().min(1).max(100000).catch(1).parse((await searchParams).page);
  const first = (page-1)*size;
  const {data,error} = await client.from("contact_messages").select("*")
    .order("created_at",{ascending:false}).order("id").range(first,first+size);

  return <Workspace current="Messages" description="Hire Me inquiries · Kathmandu time">
    {!emailConfigured() && <p className="mail-note">Inbox only. Connect your SMTP sender to receive email notifications.</p>}
    {error ? <p role="alert">Messages unavailable. Please reload the page.</p> :
      !data.length ? <p>{page===1 ? "New messages from your contact form will arrive here." : "No older messages."}</p> :
      data.slice(0,size).map(message=>
        <article key={message.id} className="desk-panel mail" data-unread={!message.is_read}>
          <header><span>{!message.is_read && <strong>Unread · </strong>}{message.topic}</span>
            <time dateTime={message.created_at}>{date.format(new Date(message.created_at))}</time></header>
          <h2>{message.name}</h2>
          <a href={"mailto:"+message.email}>{message.email}</a>
          <p dir="auto">{message.body}</p>
          <footer>
            <a className="desk-link desk-primary" href={"mailto:"+message.email+"?subject="+encodeURIComponent("Re: "+message.topic)}>Reply ↗</a>
            <form action={mark.bind(null,message.id,!message.is_read)}><button>Mark {message.is_read ? "unread":"read"}</button></form>
            <small>{delivery[message.delivery as keyof typeof delivery]}</small>
          </footer>
        </article>)}
    <div className="mail-pages">
      {page>1 && <Link className="desk-link" href={"?page="+(page-1)}>← Newer</Link>}
      {data && data.length>size && <Link className="desk-link" href={"?page="+(page+1)}>Older →</Link>}
    </div>
  </Workspace>;
}
