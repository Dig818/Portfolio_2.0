import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { schema, type Document } from "./model";

// Never send owner cookies with public reads, even on the owner's browser.
export function reader() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }) },
  }) : null;
}

export const published = cache(async (): Promise<Document[]> => {
  await connection();
  const client = reader();
  if (!client) return [];
  const { data, error } = await client.rpc("published_projects");
  if (error) {
    console.error("Project feed unavailable", error.code);
    return [];
  }
  return schema.array().parse(data);
});
