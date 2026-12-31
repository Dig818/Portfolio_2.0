export type Project = {
  slug: string;
  motif: "orbit" | "wave" | "tunnel";
  title: string;
  teaser: string;
  shortTeaser: string;
  image?: string;
  alt?: string;
};
