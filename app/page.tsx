import { published } from "./projects/published";
import { projectCard } from "./projects/model";
import { labels, role } from "./content";
import { HeroMotion } from "./hero-motion";
import { siHtml5, siCss, siJavascript, siReact, siNextdotjs, siTailwindcss, siFigma, siPython, siDjango } from "simple-icons";
import { Portfolio, ToolStrip } from "./portfolio";

import { InteractivePass } from "./interactive-pass";
import { getRequestTheme } from "./request-theme";
import { SiteNavigation } from "./site-navigation";

const tools = [siHtml5, siCss, siJavascript, siReact, siNextdotjs, siTailwindcss, siFigma, siPython, siDjango]
  .map(({ path }, index) => ({ name: labels[index], path }));

export default async function HomePage() {
  const [theme, files] = await Promise.all([getRequestTheme(), published()]);
  const projects = files.slice(0, 3).map((doc, i) => projectCard(doc, i));
  const hasWork = projects.length > 0;
  return (
    <>
      <a href="#intro" className="skip-link">Skip to introduction</a>
      <SiteNavigation initialTheme={theme} hasWork={hasWork} />
      <main className="hero-shell">
        <section id="intro" tabIndex={-1} className="hero-grid" aria-labelledby="hero-title">
          <HeroMotion />
          <div className="hero-copy">
            <h1 id="hero-title" className="hero-title">
              <span><i>Digdarshan</i></span>{" "}<span><i>Khadka</i></span>
            </h1>
            <p className="hero-role">{role}</p>
            <p className="hero-location">Kathmandu, Nepal</p>
            <div className="hero-actions">
              <a href={hasWork ? "#work" : "#craft"} className="hero-primary">{hasWork ? "View Work" : "View Craft"} <span aria-hidden="true">↗</span></a>
              <a href="#contact" className="hero-secondary">Get in Touch</a>
            </div>
          </div>
          <InteractivePass />
          <a className="scroll-hint" href="#manifesto">Scroll ↓</a>
        </section>
        <Portfolio projects={projects} key={JSON.stringify(projects)}><ToolStrip tools={tools} /></Portfolio>
      </main>
    </>
  );
}
