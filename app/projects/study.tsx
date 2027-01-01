import type { ReactNode } from "react";
import Image from "next/image";
import { Cover } from "./artwork";
import { mediaURL, projectCard, type Document, type Block } from "./model";

function StoryBlock({ block, preview }: { block: Block; preview: boolean }) {
  const url = (name: string) => mediaURL(name, preview);
  switch (block.type) {
    case "text":
      return (block.heading || block.body) && <section><div className="case-copy">
        {block.heading && <h2>{block.heading}</h2>}{block.body && <p>{block.body}</p>}
      </div></section>;
    case "image":
    case "gallery": {
      const images = (block.type === "image" ? [block] : block.items).filter(image => image.file);
      return images.length > 0 && <section><div className="case-images">
        {images.map((item, i) => <figure key={i}>
          <Image src={url(item.file)} unoptimized width={1200} height={800} alt={item.alt} />
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>)}
      </div></section>;
    }
    case "video":
      return block.file && <section><figure>
        <video controls preload="metadata" playsInline src={url(block.file)} aria-label={block.description}>
          {block.captions && <track kind="captions" srcLang="en" label="English" src={url(block.captions)} default />}
        </video>
        {block.description && <figcaption>{block.description}</figcaption>}
      </figure></section>;
    case "palette":
      return block.items.length > 0 && <section><ul className="case-palette">
        {block.items.map((item,i) => <li key={i}><span style={{backgroundColor:item.color}} />{item.name} {item.color}</li>)}
      </ul></section>;
    case "links": {
      const links = block.items.filter(link => link.url && link.label);
      return links.length > 0 && <section><ul className="case-links">
        {links.map((item,i) => <li key={i}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.label} <span className="link-arrow" aria-hidden="true">↗</span></a></li>)}
      </ul></section>;
    }
  }
}

export function Study({ project, index, preview = false, children }: {
  project: Document; index: number; preview?: boolean; children?: ReactNode;
}) {
  const details = [["Role",project.role],["Timeline",project.timeline],["Team",project.team],["Tools",project.tools]].filter(([,v]) => v);
  const label = [project.discipline, project.year].filter(Boolean).join("   /   ");
  return <article>
    <div className="case-lead">
      <div className="case-intro">
        {label && <p className="case-label">{label}</p>}
        <h1>{project.title}</h1>
        {project.summary && <p>{project.summary}</p>}
      </div>
      <Cover project={projectCard(project,index,preview)} index={index} />
    </div>
    {details.length > 0 && <dl>{details.map(([name,value]) =>
      <div key={name}><dt className="case-label">{name}</dt><dd>{value}</dd></div>)}</dl>}
    {project.blocks.map(block => block.visible && <StoryBlock key={block.id} block={block} preview={preview} />)}
    {children}
  </article>;
}
