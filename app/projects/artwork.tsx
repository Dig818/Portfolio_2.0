import Image from "next/image";
import Link from "next/link";
import type { Project } from "./data";

export function fileNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function FileHeader({ study = false }: { study?: boolean }) {
  return (
    <header className="file-header">
      {study ? (
        <div className="file-ticket">
          <Link href="/" className="monogram" aria-label="DK home" />
          <Link href="/projects" className="file-return">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <path d="M0 0h6v6H0zM8 0h6v6H8zM0 8h6v6H0zM8 8h6v6H8z" />
            </svg>
            Project Files
          </Link>
        </div>
      ) : (
        <Link href="/" className="file-ticket file-return">
          <span className="monogram" aria-hidden="true" />
          Home
        </Link>
      )}
    </header>
  );
}

// Each placeholder uses the same ticket stock, with a different line drawing.
export function Cover({ project, index }: { project: Project; index: number }) {
  if (project.image) {
    return <div className="file-cover"><Image unoptimized fill src={project.image} alt={project.alt ?? ""}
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
