import type { MetadataRoute } from "next";
import { indexable, origin } from "./site/seo";

export default async function robots():Promise<MetadataRoute.Robots> {
  // Crawlers need to read the noindex directive on test URLs.
  return {rules:{userAgent:"*",allow:"/"},sitemap:await indexable()?origin+"/sitemap.xml":undefined};
}
