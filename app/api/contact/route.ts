import { after, type NextRequest } from "next/server";
import { z } from "zod";
import { reader } from "../../projects/published";
import { notify } from "./smtp";

const submission = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(80).regex(/^[^\r\n]+$/),
  email: z.email().max(254).toLowerCase(),
  topic: z.enum(["Project","Hiring","Hello"]),
  body: z.string().trim().min(10).max(2500),
  website: z.literal(""),
});

export async function POST(request: NextRequest) {
  const respond = (status:number) => new Response(null, {status, headers:{"Cache-Control":"no-store"}});
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host") ||
      (request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin" ||
      request.headers.get("content-type") !== "application/json") return respond(403);
  const length = Number(request.headers.get("content-length"));
  if (!length || length > 16384) return respond(413);
  const parsed = submission.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) return respond(400);
  const client = reader();
  const key = process.env.CONTACT_SUBMISSION_KEY;
  if (!client || !key) return respond(503);
  const {id=crypto.randomUUID(),name,email,topic,body} = parsed.data;
  const {data,error} = await client.rpc("submit_contact", {
    p_key:key, p_id:id, p_name:name, p_email:email, p_topic:topic, p_body:body,
  });
  if (error) return respond(503);
  if (data === "limited") return respond(429);
  if (data === "duplicate") return respond(204);
  if (data !== "saved") return respond(503);

  // A slow mail relay must never block the receipt or lose a saved inquiry.
  after(async () => {
    const delivery = await notify({name,email,topic,body});
    const result = await client.rpc("contact_delivery", {p_key:key,p_id:id,p_status:delivery});
    if (result.error) console.error("Inbox delivery status unavailable",result.error.code);
  });
  return respond(204);
}
