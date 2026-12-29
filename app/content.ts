import { contactEmail } from "./contact";

// Serializable content boundary for the future published CMS record.
export const passContent = {
  name: "Digdarshan Khadka",
  role: "UI/UX & Frontend Developer",
  focus: "Design Systems • Motion • Frontend",
  tools: ["Figma", "Next.js", "GSAP", "Tailwind"],
  year: 2026,
  location: "KTM • NP",
  availability: "Open for work",
  serial: "002",
};

export const profile = {
  intro: "I’m Digdarshan, a UI/UX designer and web developer based in Kathmandu, Nepal.",
  story: "I like working on the part of a design you can’t see in a still frame. Take the pass above. I drew the notch in the K, then worked out how the ticket should turn when you pull it by one corner.",
  qualification: "Bachelor of Information Technology",
  college: "Texas College of Management & IT",
  email: contactEmail,
  linkedIn: "https://www.linkedin.com/in/digdarshan-khadka/",
};

export const statement = "I design interfaces that look sharp in a still frame. Then I build the motion that makes them feel alive, from the first scroll to the way a button responds to a tap.";
export const disciplines = [
  ["UI/UX Design", "I start with the reading order, then build the type scale and components around it.", "Aa", "Figma · Layout · Typography"],
  ["Motion & GSAP", "I tune the weight of a drag, the pause before a reveal and the way a card settles.", "↝", "GSAP · ScrollTrigger · Lenis"],
  ["Frontend Development", "I turn those components into responsive pages that work with touch, a keyboard and reduced motion.", "</>", "React · Next.js · TypeScript"],
];

export const role = "UI/UX Designer & Web Developer";
export const labels = ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS", "Figma", "Python", "Django"];

export const siteMetadata = {
  title: "Digdarshan Khadka | UI/UX Designer & Web Developer",
  description: "Digdarshan Khadka, a UI/UX designer and web developer in Kathmandu, Nepal.",
};
