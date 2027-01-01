import { liveSite } from "./site/read";
import { personData } from "./site/seo";
import { published } from "./projects/published";
import { projectCard } from "./projects/model";
import { toolNames, type Site } from "./site/model";
import { HeroMotion } from "./hero-motion";
import { siHtml5, siCss, siJavascript, siReact, siNextdotjs, siTailwindcss, siFigma, siPython, siDjango, siGsap, siTypescript, siSupabase, siPostgresql, siGit, siVercel, siFramer } from "simple-icons";
import { Portfolio, ToolStrip } from "./portfolio";

import { InteractivePass } from "./interactive-pass";
import { getRequestTheme } from "./request-theme";
import { SiteFooter } from "./contact-footer";
import { SiteNavigation } from "./site-navigation";

const icons = [siHtml5, siCss, siJavascript, siReact, siNextdotjs, siTailwindcss, siFigma, siPython, siDjango,
  siGsap, siTypescript, siSupabase, siPostgresql, siGit, siVercel, siFramer];

export async function Home({site:override, preview=false}: {site?:Site; preview?:boolean}) {
  const [site,theme,files] = await Promise.all([override ?? liveSite(), getRequestTheme(), published()]);
  const {profile,homepage:h} = site;
  const tools = h.tools.map(name=>({name,path:icons[toolNames.indexOf(name)].path}));
  const longest = Math.max(profile.first.length,profile.last.length);
  const projects = files.slice(0, 3).map((doc, i) => projectCard(doc, i));
  const hasWork = projects.length > 0;
  const target = (id:string) => !hasWork && id==="work" ? "craft" : id;
  const primary = target(h.primaryTarget);
  const secondary = target(h.secondaryTarget);
  return (
    <>
      {!preview && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:personData(site)}} />}
      <a href="#intro" className="skip-link">Skip to introduction</a>
      <SiteNavigation initialTheme={theme} hasWork={hasWork} />
      <main className="hero-shell">
        <div className="page-curtain">
          <section id="intro" tabIndex={-1} className="hero-grid" aria-labelledby="hero-title">
            <HeroMotion />
            <div className="hero-copy">
              <h1 id="hero-title" className="hero-title" aria-label={profile.first+" "+profile.last}>
                {[profile.first,profile.last].map((name,index)=>
                  <span key={index} style={{fontSize:Math.min(1,10/longest)+"em"}}><i>{name}</i>{index===0?" ":null}</span> )}
              </h1>
              <p className="hero-role">{profile.role}</p>
              <p className="hero-location">{profile.location}</p>
              <div className="hero-actions">
                <a href={"#"+primary} className="hero-primary">{primary===h.primaryTarget ? h.primary : "View Craft"} <span className="link-arrow" aria-hidden="true">↗</span></a>
                {primary!==secondary && <a href={"#"+secondary} className="hero-secondary">{secondary===h.secondaryTarget?h.secondary:"View Craft"}</a>}
              </div>
            </div>
            <InteractivePass site={site} preview={preview} />
            <a className="scroll-hint" href="#manifesto">{h.scrollLabel} ↓</a>
          </section>
          <Portfolio site={site} preview={preview} projects={projects} key={JSON.stringify(projects)}><ToolStrip tools={tools} /></Portfolio>
        </div>
      </main>
      <SiteFooter site={site} hasWork={hasWork} />
    </>
  );
}
