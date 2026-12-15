import { getRequestTheme } from "./request-theme";
import { SiteNavigation } from "./site-navigation";

const role = "UI/UX Designer & Web Developer";
const tools = ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind CSS", "Figma", "Python", "Django"];

function RestingPass() {
  return (
    <div className="pass-stage" aria-hidden="true">
      <div className="pass-assembly">
        <div className="pass-strap"><span>DK</span><span>DK</span><span>DK</span></div>
        <div className="pass-buckle" />
        <div className="pass-clip" />
        <div className="pass-card">
          <div className="pass-slot" />
          <div className="pass-identity">
            <span className="pass-brand">DK</span>
            <div className="pass-portrait" />
          </div>
          <div className="pass-name">Digdarshan Khadka</div>
          <div className="pass-role">{role}</div>
          <div className="pass-stub">
            <span className="pass-barcode" />
            <span>PASS</span>
          </div>
        </div>
      </div>
    </div>
  );
}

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
          <RestingPass />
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
