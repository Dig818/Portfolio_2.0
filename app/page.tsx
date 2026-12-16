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
              <button type="button" disabled className="hero-primary">View Work <span aria-hidden="true">↗</span></button>
              <button type="button" disabled className="hero-secondary">Get in Touch</button>
            </div>
            <p className="sr-only">Work and contact will be available when those sections open.</p>
          </div>
          <InteractivePass />
        </section>
        <div className="tools-strip" role="region" aria-label="Tools and technologies" tabIndex={0}>
          <ul>
            {tools.map((tool) => <li key={tool}><span aria-hidden="true" />{tool}</li>)}
          </ul>
        </div>
      </main>
    </>
  );
}
