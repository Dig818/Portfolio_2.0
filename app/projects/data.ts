export type Project = {
  slug: string;
  motif: "orbit" | "wave" | "tunnel";
  title: string;
  teaser: string;
  shortTeaser: string;
  image?: string;
  alt?: string;
  comingSoon?: boolean;
};

// TODO: Publish real projects in the CMS. Each publication replaces one slot.
export const upcoming: Project[] = (["orbit", "wave", "tunnel"] as const).map((motif, i) => ({
  slug: `upcoming-${i + 1}`,
  title: `Project 0${i + 1}`,
  motif,
  teaser: "Coming Soon",
  shortTeaser: "Coming Soon",
  comingSoon: true,
}));
