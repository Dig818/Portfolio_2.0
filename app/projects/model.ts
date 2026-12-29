import { z } from "zod";

export const kinds = {
  text: "Heading and text", image: "Single image", gallery: "Image gallery",
  palette: "Color palette", video: "Video", links: "External links",
};
export type Kind = keyof typeof kinds;
const text = z.string().trim().max(500);
const asset = (extension: string) => z.string().refine(value =>
  !value || (z.uuid().safeParse(value.split(".")[0]).success && value.slice(36) === "." + extension),
"Choose an uploaded file.");
const picture = z.object({ file: asset("webp"), alt: text, caption: text });
const base = z.object({ id: z.uuid(), visible: z.boolean() });
const block = z.discriminatedUnion("type", [
  base.extend({ type: z.literal("text"), heading: text, body: z.string().trim().max(12000) }),
  base.extend({ type: z.literal("image"), ...picture.shape }),
  base.extend({ type: z.literal("gallery"), items: z.array(picture).max(24) }),
  base.extend({ type: z.literal("palette"), items: z.array(z.object({
    name: text, color: z.string().regex(/^#[\da-f]{6}$/i, "Use a six-digit hex color."),
  })).max(24) }),
  base.extend({ type: z.literal("video"), file: asset("mp4"), description: text, captions: asset("vtt"), speech: z.boolean() }),
  base.extend({ type: z.literal("links"), items: z.array(z.object({
    label: text, url: z.union([z.literal(""), z.url({ protocol: /^https?$/, hostname: z.regexes.domain })]),
  })).max(24) }),
]);

export const schema = z.object({
  title: text.max(100).min(1, "Give this project a title."),
  slug: z.string().max(90).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens."),
  teaser: text, shortTeaser: text, discipline: text, year: z.string().regex(/^(?:[12]\d{3})?$/, "Enter a four-digit year."),
  summary: z.string().trim().max(3000), cover: asset("webp"), alt: text,
  role: text, timeline: text, team: text, tools: text,
  blocks: z.array(block).max(80).refine(list => new Set(list.map(b => b.id)).size === list.length, "Duplicate blocks."),
});
export type Document = z.infer<typeof schema>;
export type Block = z.infer<typeof block>;
export type Picture = z.infer<typeof picture>;
export type RecordRow = { has_draft: boolean; id: string; version: number; draft: Document; live: Document | null; updated_at: string };

export function blank(): Document {
  return { title: "", slug: "", teaser: "", shortTeaser: "", discipline: "", year: "", summary: "",
    cover: "", alt: "", role: "", timeline: "", team: "", tools: "", blocks: [] };
}
export const emptyImage = { file: "", alt: "", caption: "" };
export function newBlock(type: Kind): Block {
  const defaults = { id: crypto.randomUUID(), visible: true };
  switch (type) {
    case "text": return { ...defaults, type, heading: "", body: "" };
    case "image": return { ...defaults, type, ...emptyImage };
    case "gallery": return { ...defaults, type, items: [emptyImage] };
    case "palette": return { ...defaults, type, items: [] };
    case "links": return { ...defaults, type, items: [{ label: "", url: "" }] };
    case "video": return { ...defaults, type, file: "", description: "", captions: "", speech: false };
  }
}

export function visibleDraft(draft: Document) {
  return { ...draft, blocks: draft.blocks.filter(b => b.visible) };
}

export function mediaFiles(doc: Document) {
  const paths = [doc.cover];
  for (const b of doc.blocks) {
    if (b.type === "image" || b.type === "video") paths.push(b.file);
    if (b.type === "video") paths.push(b.captions);
    if (b.type === "gallery") paths.push(...b.items.map(item => item.file));
  }
  return [...new Set(paths.filter(Boolean))];
}

export function publishError(doc: Document) {
  if (!doc.teaser || !doc.summary || !doc.discipline || !doc.year)
    return "Add a teaser, summary, discipline and year before publishing.";
  if (doc.cover && !doc.alt) return "Describe the cover in the alt text field.";
  if (!doc.blocks.some(b => b.visible)) return "Add at least one visible case-study block.";
  for (const [i, b] of doc.blocks.entries()) {
    if (!b.visible) continue;
    const prefix = "Block " + (i + 1) + " · ";
    if (b.type === "text" && (!b.heading || !b.body)) return prefix + "Add a heading and body text.";
    if ("items" in b && !b.items.length) return prefix + "Add an item or hide this block.";
    const images = b.type === "gallery" ? b.items : b.type === "image" ? [b] : [];
    if (images.some(item => !item.file || !item.alt)) return prefix + "Add each image and its alt text.";
    if (b.type === "links" && b.items.some(item => !item.label || !item.url)) return prefix + "Complete each label and link.";
    if (b.type === "video" && (!b.file || !b.description || (b.speech && !b.captions)))
      return prefix + "Add a video, description and captions for spoken audio.";
  }
}

export function mediaURL(file: string, preview = false) {
  return (preview ? "/admin/media/" : "/project-media/") + file;
}

export function projectCard(doc: Document, index: number, preview = false) {
  const motifs = ["orbit","wave","tunnel"] as const;
  return { title: doc.title, slug: doc.slug, teaser: doc.teaser, shortTeaser: doc.shortTeaser || doc.teaser,
    image: doc.cover ? mediaURL(doc.cover, preview) : undefined, alt: doc.alt, motif: motifs[index % motifs.length] };
}
