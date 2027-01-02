"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFDocumentLoadingTask, RenderTask } from "pdfjs-dist";
import type { Credential } from "./site/model";
import { profileURL } from "./site/paths";
import "./certificate.css";

function Page({ doc, page, full }: { doc: PDFDocumentProxy; page: number; full: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("Loading…");
  useEffect(() => {
    const target = canvas.current!;
    let render: RenderTask | undefined;
    let disposed = false;
    async function draw() {
      try {
        const sheet = await doc.getPage(page);
        if (disposed) return;
        const size = sheet.getViewport({ scale: 1 });
        const viewport = sheet.getViewport({ scale: (full ? 2200 : 480) / Math.max(size.width, size.height) });
        target.width = Math.ceil(viewport.width);
        target.height = Math.ceil(viewport.height);
        render = sheet.render({ canvas: target, viewport });
        await render.promise;
        if (!disposed) setStatus("");
      } catch {
        if (!disposed) setStatus(full ? "Preview unavailable. Try downloading the PDF." : "PDF");
      } finally {
        if (!disposed && !full) void doc.loadingTask.destroy();
      }
    }
    void draw();
    return () => {
      disposed = true;
      render?.cancel();
    };
  }, [doc, page, full]);

  return <>
    {status && <span role="status">{status}</span>}
    <canvas hidden={!!status} ref={canvas} aria-label={`Certificate page ${page}`} />
  </>;
}

function Proof({ url, page, onCount }: {
  url: string; page: number; onCount?: (pages: number) => void;
}) {
  const loading = useRef<HTMLSpanElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let task: PDFDocumentLoadingTask | undefined;
    let disposed = false;
    async function load() {
      try {
        const pdf = await import("pdfjs-dist");
        if (disposed) return;
        pdf.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        task = pdf.getDocument({ url, useWasm: false });
        const document = await task.promise;
        if (disposed) return;
        onCount?.(document.numPages);
        setDoc(document);
      } catch {
        if (!disposed) setFailed(true);
      }
    }
    // Closed disclosures and distant thumbnails should cost no PDF requests.
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        void load();
      }
    }, { rootMargin: "160px" });
    observer.observe(loading.current!.parentElement!);
    return () => {
      disposed = true;
      observer.disconnect();
      if (task && !task.destroyed) void task.destroy();
    };
  }, [url, onCount]);
  if (doc) return <Page key={page} doc={doc} page={page} full={!!onCount} />;
  return <span ref={loading} role="status">{failed ? (onCount ? "Preview unavailable. Try downloading the PDF." : "PDF") : "Loading…"}</span>;
}

export function Certificate({ row, index, preview }: {row: Credential; index: number; preview: boolean}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [zoom, setZoom] = useState(false);
  const url = profileURL(row.document, preview);
  const number = String(index + 1).padStart(2, "0");
  const links = <>
    {row.url && <a href={row.url}>Verify ↗</a>}
    <a download href={url}>Download PDF ↓</a>
  </>;

  return <article className="cert">
    <button type="button" className="cert-open" aria-haspopup="dialog" aria-label={`Preview ${row.title}`}
      onClick={() => { setPage(1); dialog.current?.showModal(); }}>
      <span className="cert-print"><Proof url={url} page={1} /></span>
      <span className="cert-info">
        <small>Cert. {number} / Preview ↗</small>
        <strong>{row.title}</strong>
        <span>{row.issuer}{row.date && <time dateTime={row.date}> · {row.date}</time>}</span>
      </span>
    </button>
    <div className="cert-links">{links}</div>
    <dialog className="cert-view" ref={dialog} aria-label={row.title} data-lenis-prevent=""
      onClose={() => { setPage(0); setPages(1); setZoom(false); }}>
      <div className="cert-bar">
        <div><small>Certificate / {number}</small><strong>{row.title}</strong></div>
        <button type="button" autoFocus onClick={() => dialog.current?.close()}>Close ×</button>
      </div>
      {page > 0 && <div className="cert-paper" data-zoom={zoom} tabIndex={0}>
        <Proof url={url} page={page} onCount={setPages} />
      </div>}
      <div className="cert-controls">
        {pages > 1 && <>
          <button type="button" disabled={page <= 1} aria-label="Previous page" onClick={() => setPage(page-1)}>←</button>
          <span aria-live="polite">{page} / {pages}</span>
          <button type="button" disabled={page >= pages} aria-label="Next page" onClick={() => setPage(page+1)}>→</button>
        </>}
        <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? "Fit page" : "Zoom +"}</button>
        {links}
      </div>
    </dialog>
  </article>;
}
