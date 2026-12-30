import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { liveSite } from "./read";
import { profileURL } from "./paths";
import type { Site } from "./model";

const domain = "digdarshankhadka.com.np";
export const origin = "https://"+domain;

// A Vercel production deployment may also have a publicly accessible preview alias.
export async function indexable() {
  const host=(await headers()).get("host")?.toLowerCase();
  return process.env.ENABLE_INDEXING==="true" && host===domain &&
    (!process.env.VERCEL_ENV || process.env.VERCEL_ENV==="production");
}

export async function pageMetadata(path:string, label?:string, summary?:string, empty=false):Promise<Metadata> {
  const {settings,profile}=await liveSite();
  const title=label ? label+" | "+profile.first+" "+profile.last : settings.title;
  const description=summary || settings.description;
  const url=origin+path;
  const images=settings.image ? [origin+profileURL(settings.image)] : [];
  const enabled=!empty && await indexable();
  return {
    title,description,robots:{index:enabled,follow:enabled},
    alternates:enabled ? {canonical:url} : undefined,
    openGraph:{type:"website",url,title,description,images},
    twitter:{card:images.length?"summary_large_image":"summary",title,description,images},
  };
}

export function personData({profile}:Site) {
  return JSON.stringify({
    "@context":"https://schema.org","@type":"Person",name:profile.first+" "+profile.last,
    givenName:profile.first,familyName:profile.last,jobTitle:profile.role,url:origin+"/",
    sameAs:profile.linkedIn?[profile.linkedIn]:undefined,
    image:profile.portrait?origin+profileURL(profile.portrait):undefined,
  }).replace(/</g,"\\u003c");
}
