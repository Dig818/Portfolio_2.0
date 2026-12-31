import { z } from "zod";
import { disciplines, labels, passContent, profile, role, siteMetadata, statement } from "../content";

const required = (max: number) => z.string().trim().min(1, "This field is required.").max(max);
const asset = (ext:string) => z.string().refine(value => !value ||
  (z.uuid().safeParse(value.slice(0,36)).success && value.slice(36) === "." + ext), "Choose an uploaded file.");
const catalog = ["HTML","CSS","JavaScript","React","Next.js","Tailwind CSS","Figma","Python","Django",
  "GSAP","TypeScript","Supabase","PostgreSQL","Git","Vercel","Framer"] as const;
export const toolNames: readonly string[] = catalog;
const sequence = (max:number) => z.array(z.string().refine(name=>toolNames.includes(name),"Choose a listed tool.")).min(1).max(max)
  .refine(items => new Set(items).size === items.length, "Select each tool only once.");

export const profileSchema = z.object({
  first: required(16), last: required(16), role: required(65), location: required(45), locationCode: required(9),
  zone: required(64).refine(zone => {
    try { new Intl.DateTimeFormat("en",{timeZone:zone}); return true; } catch { return false; }
  }, "Use a valid time zone such as Asia/Kathmandu."),
  availability: z.string().trim().max(18), intro: required(450), story: z.string().trim().max(1800),
  email: z.union([z.literal(""),z.email().max(180)]),
  linkedIn: z.union([z.literal(""),z.url({protocol:/^https$/,hostname:/^(www\.)?linkedin\.com$/}).max(300)]),
  portrait: asset("webp"), cv: asset("pdf"),
}).refine(data => !!(data.email || data.linkedIn), "Keep an email address or LinkedIn profile for Hire Me.");

export const targets = ["work","craft","about","contact"] as const;
export const momoDefaults = {
  visible: true,
  heading: "Fuel the next build",
  message: "Enjoyed the work? Treat me to a plate of momo in Kathmandu.",
  label: "Buy Me a Momo",
  url: "https://buymemomo.com/digdarshan",
};

export const homeSchema = z.object({
  primary: required(20), primaryTarget:z.enum(targets), secondary: required(20), secondaryTarget:z.enum(targets),
  scrollLabel: required(18), passTitle: required(18), passRole: z.string().trim().max(32),
  focus: required(42), year: z.string().regex(/^\d{4}$/, "Use four digits."), serial: required(6),
  tools: sequence(catalog.length), passTools: sequence(4),
  statement: required(220), craftTitle: required(35),
  disciplines: z.array(z.object({name:required(36), description:required(300), glyph:required(4), tags:required(90)})).length(3),
  momo: z.object({
    visible: z.boolean(), heading: required(60), message: required(180), label: required(32),
    url: z.url({protocol:/^https$/,hostname:/^buymemomo\.com$/}).max(300),
  }).optional(),
  aboutTitle:required(40), contactFirst: required(18), contactLast:required(18), message:required(360),
  emailLabel:required(28), linkedInLabel:required(34), cvLabel:required(28),
});
export type Profile = z.infer<typeof profileSchema>;
export type Homepage = z.infer<typeof homeSchema>;
const entrySchema = z.object({
  id:z.uuid(), kind:z.enum(["education","certificate"]),
  title:required(120), issuer:required(120),
  date:z.union([z.literal(""),z.iso.date()]),
  url:z.union([z.literal(""),z.url({protocol:/^https$/,hostname:z.regexes.domain}).max(500)]),
  document:asset("pdf"),
});
export type Credential = z.infer<typeof entrySchema>;
export const areas = {profile:profileSchema,homepage:homeSchema,
  credentials:z.object({entries:z.array(entrySchema).max(50).refine(
    rows=>new Set(rows.map(row=>row.id)).size===rows.length,"Duplicate entry.")}),
  settings:z.object({title:required(100),description:required(300),image:asset("webp")}),
};
export type Site = {[K in keyof typeof areas]:z.infer<(typeof areas)[K]>};
export type Area = keyof Site;

export const defaults: Site = {
  settings:{...siteMetadata,image:""},
  credentials:{entries:[{
    id:"1d6f219d-9609-48a8-8262-2b91d1f34541",kind:"education",
    title:profile.qualification,issuer:profile.college,date:"",document:"",url:"",
  }]},
  profile: {
    first: "Digdarshan", last: "Khadka", role, location: "Kathmandu, Nepal", locationCode: passContent.location,
    zone:"Asia/Kathmandu", availability:passContent.availability, intro:profile.intro, story:profile.story,
    email:profile.email, linkedIn:profile.linkedIn, portrait:"", cv:"",
  },
  homepage: homeSchema.parse({
    primary:"View Work", primaryTarget:"work", secondary:"Get in Touch", secondaryTarget:"contact", scrollLabel:"Scroll",
    passTitle:"All access", passRole:passContent.role, focus:passContent.focus, year:String(passContent.year),
    serial:passContent.serial, passTools:passContent.tools.map(name=>name==="Tailwind"?"Tailwind CSS":name),
    tools:labels, statement, craftTitle:"Craft & Stack",
    disciplines:disciplines.map(([name,description,glyph,tags])=>({name,description,glyph,tags})),
    aboutTitle:"Behind the screen", contactFirst:"Let’s build", contactLast:"something",
    message:"Tell me what you’re building, what you need help with and when you’d like to launch.",
    emailLabel:"Email me", linkedInLabel:"Connect on LinkedIn", cvLabel:"Download CV",
  }),
};

export function parseSite(input:unknown) {
  return z.object(areas).partial().parse(input);
}
