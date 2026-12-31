"use client";

import Link from "next/link";
import { useState } from "react";
import { Cover, fileNumber } from "../../projects/artwork";
import { projectCard, type RecordRow } from "../../projects/model";
import { changeProject } from "./actions";
import { Ticket } from "./ticket";

export function Register({files, connected}: {files:RecordRow[]; connected:boolean}) {
  const [active, setActive] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const index = Math.max(0, files.findIndex(file => file.id === active));
  const file = files[index];
  const number = files.slice(0,index).filter(row => row.live).length;
  async function move(row:RecordRow, direction:"up"|"down", i:number) {
    if (pending) return;
    setPending(true);
    setActive(row.id);
    try {
      const result = await changeProject(direction,row.id,row.version);
      setStatus("error" in result ? result.error : row.draft.title + " moved to position " + (direction === "up" ? i : i + 2));
    } catch { setStatus("Move failed. Check your connection and retry."); }
    finally { setPending(false); }
  }

  return <div className="register">
    <div className="proof-display grid-flow-dense">
      <div className="proof-window" key={file?.id}>
        {file ? <Cover project={projectCard(file.draft,number,true)} index={number} /> : <Ticket />}
      </div>
      <div className="proof-caption">
        <h2 className="proof-title">{(file?.draft.title || "Your first case study").split(" ").map((word,i) =>
          <span key={i}>{word} </span>)}</h2>
        <p>{file ? file.draft.teaser || "No teaser yet." : "Start with a title and a URL. Add the story, images and links when you’re ready."}</p>
        <div className="controls">
          <Link className="desk-link" href={"/admin/project-files/" + (file?.id ?? "new")}>
            {file ? "Edit project" : "Start a draft"} ↗
          </Link>
          {files.length > 1 && <>
            <button className="mini" aria-label="Previous cover" onClick={() => setActive(files[(index+files.length-1)%files.length].id)}>←</button>
            <button className="mini" aria-label="Next cover" onClick={() => setActive(files[(index+1)%files.length].id)}>→</button>
          </>}
        </div>
      </div>
    </div>
    <div className="register-heading"><h2>Display order</h2>
      {files.some(f => f.live) && <a href="/projects" className="desk-link" target="_blank" rel="noopener noreferrer">View directory ↗</a>}
    </div>
    <p role="status">{status || (files.length ? "Moving a published file updates the site immediately." : connected ? "No projects yet." : "")}</p>
    <ol>{files.map((row,i) => <li key={row.id} data-current={row.id === file.id}
      onFocus={() => setActive(row.id)} onPointerEnter={event => {if(event.pointerType==="mouse") setActive(row.id);}}>
      <Link href={"/admin/project-files/" + row.id}>
        <span className="serial">{fileNumber(i)}</span>
        <span>{row.draft.title}<small>{row.live ? row.has_draft ? "Published · Unpublished edits" : "Published" : "Draft"}</small></span>
      </Link>
      <div className="controls">
        {(["up","down"] as const).map(direction => {
          const disabled = pending || i === (direction === "up" ? 0 : files.length-1);
          return <button className="mini" key={direction} aria-label={"Move " + row.draft.title + " " + direction}
            aria-disabled={disabled} onClick={() => !disabled && move(row,direction,i)}>{direction==="up"?"↑":"↓"}</button>;
        })}
      </div>
    </li>)}</ol>
  </div>;
}
