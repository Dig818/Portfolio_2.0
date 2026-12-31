import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { reader } from "../projects/published";
import { defaults, parseSite, type Site } from "./model";

export const liveSite = cache(async (): Promise<Site> => {
  await connection();
  const client = reader();
  if (!client) return defaults;
  const {data,error} = await client.rpc("site_publication");
  if (error) {
    console.error("Site content unavailable", error.code);
    return defaults;
  }
  return { ...defaults, ...parseSite(data) };
});
