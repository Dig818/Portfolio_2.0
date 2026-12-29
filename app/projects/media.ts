import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

export async function serve(client: SupabaseClient | null, name: string, request: Request) {
  const gone = () => new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  if (!client || !z.uuid().safeParse(name.slice(0,36)).success || !/^\.(webp|mp4|vtt)$/.test(name.slice(36))) return gone();
  const { data } = await client.storage.from("project-files").download(name);
  if (!data) return gone();
  const headers = {
    "Content-Type": name.endsWith(".mp4") ? "video/mp4" : name.endsWith(".vtt") ? "text/vtt" : "image/webp",
    "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Accept-Ranges": "bytes",
    "Content-Security-Policy": "default-src 'none'",
  };
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") || "");
  if (!range) return new Response(data, {headers});
  const start = Number(range[1]);
  const end = Math.min(data.size - 1, Number(range[2] || data.size - 1));
  if (start > end) return new Response(null, {status:416, headers:{"Content-Range":"bytes */"+data.size}});
  return new Response(data.slice(start,end+1), {status:206, headers:{
    ...headers, "Content-Range": "bytes " + start + "-" + end + "/" + data.size,
  }});
}
