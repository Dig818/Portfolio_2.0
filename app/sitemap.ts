import type { MetadataRoute } from "next";
import { indexable, origin } from "./site/seo";
import { published } from "./projects/published";

export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  if (!await indexable()) return [];
  const projects=await published();
  return [{url:origin+"/"},...(projects.length?[{url:origin+"/projects"}]:[]),
    ...projects.map(project=>({url:origin+"/projects/"+project.slug}))];
}
