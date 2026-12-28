import Image from "next/image";
import Link from "next/link";
import { projects, type Project } from "./data";

export function fileNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function FileHeader({ index }: { index?: number }) {
  const count = projects.length;
  return (
    <header className="file-header">
      <Link href="/" className="monogram" aria-label="DK home" />
      {index === undefined ? (
        <Link href="/" className="file-return">← Home</Link>
      ) : (
        <>
          <Link href="/projects" className="file-return">← Project Files</Link>
          <div className="file-step">
            <Link href={`/projects/${projects[(index + count - 1) % count].slug}`} aria-label="Previous project">←</Link>
            <span>{fileNumber(index)} / {fileNumber(count - 1)}</span>
            <Link href={`/projects/${projects[(index + 1) % count].slug}`} aria-label="Next project">→</Link>
          </div>
        </>
      )}
    </header>
  );
}

// Each placeholder uses the same ticket stock, with a different line drawing.
export function Cover({ project, index }: { project: Project; index: number }) {
  if (project.image) {
    return <div className="file-cover"><Image fill src={project.image} alt={project.alt ?? ""}
      sizes="(max-width: 760px) 100vw, 50vw" /></div>;
  }
  return (
    <div className={`file-cover ${project.motif}`} aria-hidden="true">
      <svg viewBox="0 0 500 380" fill="none" stroke="currentColor" strokeWidth="1.6">
        {Array.from({ length: 40 }, (_, i) => {
          if (project.motif === "orbit") {
            return <ellipse key={i} cx="310" cy="184" rx="176" ry="73" transform={`rotate(${i * 4.5} 310 184)`} />;
          }
          if (project.motif === "wave") {
            return <path key={i} d={`M-20 ${190 + i * 5} C180 ${440 - i * 7} 290 ${-230 + i * 12} 530 ${95 + i * 6}`} />;
          }
          const size = 332 - i * 7.6;
          return <rect key={i} x={310 - size / 2} y={188 - size / 2} width={size} height={size}
            transform={`rotate(${i * 2.4} 310 188)`} />;
        })}
      </svg>
      <strong>{fileNumber(index)}</strong>
      <span className="file-stub"><span className="monogram" /><span className="pass-barcode" /></span>
    </div>
  );
}
