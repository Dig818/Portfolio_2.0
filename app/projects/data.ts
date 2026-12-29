export type Project = {
  slug: string;
  motif: "orbit" | "wave" | "tunnel";
  title: string;
  teaser: string;
  shortTeaser: string;
  image?: string;
  alt?: string;
};

// TODO: replace numbered proofs with approved project records and media.
export const projects: Project[] = [
  { slug: "project-01", motif: "orbit", title: "Project title 01", teaser: "[The problem I solved]", shortTeaser: "[Problem solved]" },
  { slug: "project-02", motif: "wave", title: "Project title 02", teaser: "[A design choice I tested]", shortTeaser: "[Design decision]" },
  { slug: "project-03", motif: "tunnel", title: "Project title 03", teaser: "[A technical challenge I tackled]", shortTeaser: "[Build challenge]" },
];
