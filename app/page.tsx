import { HeroMotion } from "./hero-motion";
import { siHtml5, siCss, siJavascript, siReact, siNextdotjs, siTailwindcss, siFigma, siPython, siDjango } from "simple-icons";
import { Portfolio, ToolStrip } from "./portfolio";

import { InteractivePass } from "./interactive-pass";
import { getRequestTheme } from "./request-theme";
import { SiteNavigation } from "./site-navigation";

const role = "UI/UX Designer & Web Developer";
const labels = ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS", "Figma", "Python", "Django"];

const tools = [siHtml5, siCss, siJavascript, siReact, siNextdotjs, siTailwindcss, siFigma, siPython, siDjango]
  .map(({ path }, index) => ({ name: labels[index], path }));

export default async function HomePage() {
  const theme = await getRequestTheme();
  return (
    <>
      <a href="#intro" className="skip-link">Skip to introduction</a>
      <SiteNavigation initialTheme={theme} />
      <main className="hero-shell" id="intro" tabIndex={-1}>
        <section className="hero-grid" aria-labelledby="hero-title">
          <HeroMotion />
          <div className="hero-copy">
            <h1 id="hero-title" className="hero-title">
              <span><i>Digdarshan</i></span>{" "}<span><i>Khadka</i></span>
            </h1>
            <p className="hero-role">{role}</p>
            <p className="hero-location">Kathmandu, Nepal</p>
            <div className="hero-actions">
              <a href="#featured-project" className="hero-primary">View Work <span aria-hidden="true">↗</span></a>
              <a href="#contact" className="hero-secondary">Get in Touch</a>
            </div>
          </div>
          <InteractivePass />
        </section>
        <ToolStrip tools={tools} />
        <Portfolio />
      </main>
    </>
  );
}
