"use client";

import { useState, type FormEvent } from "react";

const profile = {
  intro: "I’m Digdarshan, a UI/UX designer and web developer based in Kathmandu, Nepal.",
  story: "I like working on the part of a design you can’t see in a still frame. Take the pass above. I drew the notch in the K, then worked out how the ticket should turn when you pull it by one corner.",
  qualification: "Bachelor of Information Technology",
  college: "Texas College of Management & IT",
  email: "", cv: "",
};

const support = {
  visible: false, heading: "Buy Me a Momo", message: "", buttonLabel: "", destinationUrl: "",
};

const files = [
  { title: "Portfolio V2", category: "Design & development", summary: "One site for my design and development work.", note: "The desktop sidebar becomes a full-screen menu on a phone. Both use the same section links and color settings.", target: "#featured-project", action: "View feature" },
  { title: "Backstage pass", category: "Interaction study", summary: "A draggable ID card with a physical flip.", note: "Grab a corner to lift the pass, then let go. The strap bends under the weight of the ticket. Tap it or use Enter to read the reverse.", target: "#intro", action: "Try the pass" },
  { title: "Five palettes", category: "Design system study", summary: "One identity across five color themes.", note: "Each palette pairs a ticket color with a contrasting ink. Change the theme in the navigation to see both sides of the ticket update.", target: "#intro", action: "View the hero" },
];

const journey = [
  ["Finding the identity", "I explored three directions in Figma. The backstage ticket gave the name and monogram a place to live beyond the headline."],
  ["Building the system", "I mapped the type, spacing and five palettes to shared styles so the desktop and mobile layouts could change together."],
  ["Giving the pass weight", "I connected the strap to the ticket and tuned how a pull, a flick and a tap each feel."],
  ["Opening the files", "I brought the work, the decisions behind it and my background together on this page."],
];

export function ToolStrip({ tools }: { tools: string[] }) {
  const [paused, setPaused] = useState(false);
  return <div className="tools-strip" role="region" aria-label="Tools and technologies" tabIndex={0}>
    <div className="tool-window"><div className="tool-track" style={{ animationPlayState: paused ? "paused" : "running" }}>
      {[0, 1].map(n => <ul key={n} aria-hidden={n === 1}>
        {tools.map(tool => <li key={tool}><span aria-hidden="true" />{tool}</li>)}
      </ul>)}
    </div></div>
    <button onClick={() => setPaused(!paused)} aria-label={paused ? "Resume technologies" : "Pause technologies"}>{paused ? "▶" : "Ⅱ"}</button>
  </div>;
}

function Contact() {
  const [status, setStatus] = useState("");
  async function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = [data.get("subject"), data.get("message"), data.get("name"), data.get("email")].join("\n\n");
    try {
      await navigator.clipboard.writeText(body);
      setStatus("Draft copied. No message was sent.");
    } catch {
      setStatus("Copy unavailable. You can still select and copy the text in each field.");
    }
  }
  return <section id="contact" className="band panel" tabIndex={-1}><div className="spread split">
    <div><h2>Let’s work <em>together.</em></h2>
      <p className="lead">I’m open to job opportunities and freelance projects.</p>
      {profile.email ? <a href={"mailto:" + profile.email}>{profile.email} ↗</a> :
        <p>My contact address is coming soon. You can draft an inquiry here and copy it for later.</p>}
    </div>
    <form method="post" onSubmit={compose} onChange={() => setStatus("")}>
      <label>Name<input name="name" autoComplete="name" required placeholder="Your name" /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
      <label>Subject<input name="subject" required placeholder="What’s it about?" /></label>
      <label>Message<textarea name="message" required rows={5} placeholder="Tell me about your project." /></label>
      <button className="solid">Copy inquiry <span aria-hidden="true">⧉</span></button>
      <output aria-live="polite">{status}</output>
    </form>
  </div></section>;
}

export function Portfolio() {
  return <div className="portfolio">
    <section id="featured-project" className="band panel" tabIndex={-1}><div className="spread feature">
      <div className="feature-head"><p className="kicker">Featured Project</p><h2>{files[0].title}</h2><p>{files[0].category}</p></div>
      <div className="cover" aria-label="Portfolio artwork with mobile inset" role="img"><span className="cover-mark" /><span className="inset">DK<br />V.02</span></div>
      <div className="feature-body"><p className="lead">{files[0].summary}</p>
        <dl><dt>Problem</dt><dd>How do I show interaction design on a portfolio page?</dd><dt>My role</dt><dd>UI/UX design and web development</dd></dl>
        <ul><li>Interactive backstage pass</li><li>Five color palettes</li><li>Keyboard and reduced-motion support</li></ul>
        <p>Figma · Next.js · TypeScript · CSS</p><a className="solid" href="#project-files">Explore files ↓</a>
      </div>
    </div></section>
    <section className="band" id="project-files" tabIndex={-1}><div className="spread">
      <div className="heading"><h2>Project Files</h2><span>({String(files.length).padStart(2, "0")})</span></div>
      {files.map((file,i) => <details className="file" key={file.title}>
        <summary><span className="thumb" aria-hidden="true">0{i+1}</span><span><strong>{file.title}</strong>{file.summary}</span><span className="open" aria-hidden="true">Open file</span></summary>
        <div className="notes"><b>{file.category}</b><p>{file.note}</p><a href={file.target}>{file.action} ↗</a></div>
      </details>)}
    </div></section>
    <section id="about" className="band panel" tabIndex={-1}><div className="spread">
      <h2>Behind the Screen</h2><div className="split">
        <figure><div className="media">Portrait pending</div><figcaption>Digdarshan Khadka</figcaption></figure>
        <div><p className="lead">{profile.intro}</p><p>{profile.story}</p>
          <div className="interests"><b>Interests</b><p>Typography, interaction design and web development.</p></div>
          {profile.cv && <a href={profile.cv}>Download CV ↓</a>}
          <a href="#contact">Get in touch ↗</a>
        </div></div>
    </div></section>
    <section id="journey" className="band" tabIndex={-1}><div className="spread">
      <h2>Journey</h2><ol className="timeline">{journey.map(([title,body],i) =>
        <li key={title}><span>Portfolio V2 / 0{i+1}</span><h3>{title}</h3><p>{body}</p></li>)}</ol>
    </div></section>
    <section id="education" className="band panel" tabIndex={-1}><div className="spread">
      <h2>Education</h2><div className="academic"><span>{profile.college}</span><h3>{profile.qualification}</h3></div>
    </div></section>
    <section id="certificates" className="band" tabIndex={-1}><div className="spread">
      <h2>Certifications</h2><div className="credentials">{[1,2,3].map(n =>
        <figure key={n}><div className="media">Certificate 0{n}</div><figcaption>Preview coming soon</figcaption></figure>)}</div>
    </div></section>
    <Contact />
    {support.visible && support.buttonLabel && URL.canParse(support.destinationUrl) &&
      new URL(support.destinationUrl).protocol === "https:" && (
        <aside className="band spread">
          <h2>{support.heading}</h2>
          <p>{support.message}</p>
          <a href={support.destinationUrl}>{support.buttonLabel} ↗</a>
        </aside>
      )}
    <footer className="spread"><a className="monogram" href="#intro" aria-label="DK, introduction" /><span>© Digdarshan Khadka</span><a href="#intro">Back to top ↑</a></footer>
  </div>;
}
