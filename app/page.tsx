import { Portfolio, ToolStrip } from "./portfolio";

import { InteractivePass } from "./interactive-pass";
import { getRequestTheme } from "./request-theme";
import { SiteNavigation } from "./site-navigation";

const role = "UI/UX Designer & Web Developer";
const tools = ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS", "Figma", "Python", "Django"];

export default async function HomePage() {
  const theme = await getRequestTheme();
  return (
    <>
      <a href="#intro" className="skip-link">Skip to introduction</a>
      <SiteNavigation initialTheme={theme} />
      <main className="hero-shell" id="intro" tabIndex={-1}>
        <section className="hero-grid" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title" className="hero-title">
              <span>Digdarshan</span>{" "}<span>Khadka</span>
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
