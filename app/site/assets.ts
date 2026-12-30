import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function profileAsset(client:SupabaseClient|null, name:string) {
  const headers = new Headers({"Cache-Control":"private, no-store","X-Robots-Tag":"noindex","X-Content-Type-Options":"nosniff",
    "Content-Security-Policy":"default-src 'none'; sandbox"});
  const missing = () => new Response(null,{status:404,headers});
  if (!client || !z.uuid().safeParse(name.slice(0,36)).success || ![".pdf",".webp"].includes(name.slice(36))) return missing();
  const {data} = await client.storage.from("profile-assets").download(name);
  if (!data) return missing();
  const pdf = name.endsWith(".pdf");
  headers.set("Content-Type",pdf?"application/pdf":"image/webp");
  if (pdf) headers.set("Content-Disposition",'attachment; filename="Digdarshan-Khadka.pdf"');
  return new Response(data,{headers});
}
