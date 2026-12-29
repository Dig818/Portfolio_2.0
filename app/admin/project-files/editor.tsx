"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Cover } from "../../projects/artwork";
import { projectCard, blank, kinds, newBlock, type Document, type Kind, type RecordRow } from "../../projects/model";
import { changeProject } from "./actions";
import { Field, Photo, BlockFields, moved } from "./fields";

type Action = "save"|"publish"|"delete"|"unpublish";
const questions = {
  publish: "Publish this revision? Visitors will see the visible blocks immediately.",
  delete: "Delete this project, including the draft and any live version? This cannot be undone.",
  unpublish: "Remove this project from the public site? Your private draft will stay here.",
};

export function Editor({initial, index}: {initial:RecordRow|null; index:number}) {
  const router = useRouter();
  const [draft,setDraft] = useState<Document>(initial?.draft ?? blank);
  const [version,setVersion] = useState(initial?.version ?? 0);
  const [id,setId] = useState(initial?.id);
  const [live,setLive] = useState(initial?.live?.slug);
  const [dirty,setDirty] = useState(false);
  const [pending,setPending] = useState(false);
  const [status,setStatus] = useState(initial ? initial.has_draft ? "Draft saved" : "Published" : "New draft");
  const [error,setError] = useState("");
  const [phone,setPhone] = useState(false);
  const [viewing,setViewing] = useState(false);
  const preview = useRef<HTMLDialogElement>(null);

  useEffect(()=>{
    if (!dirty) return;
    function warn(e:BeforeUnloadEvent){ e.preventDefault(); e.returnValue = true; }
    function leave(e:MouseEvent){
      if ((e.target as HTMLElement).closest('a[href]:not([target])') && !confirm("Discard your unsaved changes?")) e.preventDefault();
    }
    window.addEventListener("beforeunload",warn);
    document.addEventListener("click",leave,true);
    return ()=>{window.removeEventListener("beforeunload",warn);document.removeEventListener("click",leave,true);};
  },[dirty]);

  function change(next:Partial<Document>, message="Unsaved changes") {
    setDraft({...draft,...next});
    setDirty(true);
    setError("");
    setStatus(message);
  }

  function focus(block:string, selector:string) {
    requestAnimationFrame(()=>document.getElementById(block)?.querySelector<HTMLElement>(selector)?.focus());
  }

  async function upload(file:File, done:(name:string,audio:boolean)=>void) {
    const data = new FormData();
    data.set("file",file);
    setPending(true); setError(""); setStatus("Uploading…");
    try {
      const response = await fetch("/admin/project-files/upload", {method:"POST",headers:{"x-project-upload":"1"},body:data});
      const result = await response.json();
      if (!response.ok || !result.name) setError(result.error || "Upload failed.");
      else done(result.name,Boolean(result.speech));
    } catch { setError("Upload failed. Check your connection and sign-in, then retry."); }
    finally { setPending(false); setStatus("Unsaved changes"); }
  }

  async function run(action:Action) {
    if (pending || (action!=="save" && !confirm(questions[action]))) return;
    setError(""); setPending(true); setStatus("Saving…");
    try {
      const result = await changeProject(action, id ?? crypto.randomUUID(),version,
        action==="save" || action==="publish" ? draft : undefined);
      if ("error" in result) { setError(result.error); setStatus("Save failed"); return; }
      if (action==="delete") {
        setDirty(false);
        router.replace("/admin/project-files");
        return;
      }
      setDirty(false);
      setVersion(result.version); setId(result.id);
      if (action==="publish") setLive(draft.slug);
      if (action==="unpublish") setLive(undefined);
      setStatus(action==="publish" ? "Published" : action==="unpublish" ? "Unpublished" : "Draft saved");
      if (!id) router.replace("/admin/project-files/"+result.id);
    } catch { setError("Could not save. Check your connection and retry."); setStatus("Save failed"); }
    finally { setPending(false); }
  }

  const field = (key:Exclude<keyof Document,"blocks">,label:string,long=false,hint?:string) =>
    <Field label={label} value={draft[key]} long={long} hint={hint} change={value=>change({[key]:value})}/>;

  return <div className="editor">
    <fieldset disabled={pending} className="editor-body">
      <div className="jacket">
        <div className="field-stack">
          {field("title","Project title")}
          {field("slug","URL slug",false,"Public path · /projects/" + (draft.slug || "your-project"))}
          <div className="fields">
            {field("discipline","Discipline")}
            {field("year","Year")}
          </div>
          {field("teaser","Directory teaser")}
          {field("shortTeaser","Short teaser (optional)")}
        </div>
        <div className="cover-desk">
          <div className="live-proof">
            <Cover project={projectCard(draft,index,true)} index={index} />
            <div><strong>{draft.title || "Untitled project"}</strong>
              <p>{[draft.discipline,draft.year].filter(Boolean).join(" / ") || "Cover preview"}</p>
            </div>
          </div>
          <Photo cover item={{file:draft.cover,alt:draft.alt,caption:""}}
            edit={item=>change({cover:item.file,alt:item.alt})} upload={upload}/>
        </div>
      </div>
      {field("summary","Project summary",true)}
      <details className="fold">
        <summary>Role, timeline, team and tools</summary>
        <div className="fields">{field("role","My role")}{field("timeline","Timeline")}{field("team","Team")}{field("tools","Tools")}</div>
      </details>
      <section className="story">
        <h2>Case study</h2>
        {!draft.blocks.length && <p>Start with the brief, a key image or the outcome.</p>}
        {draft.blocks.map((block,i)=><div className="cut" key={block.id} id={block.id}>
          <div className="cut-header">
            <h3>{String(i+1).padStart(2,"0")} / {kinds[block.type]}</h3>
            <div className="controls">
              {(["up","down"] as const).map(direction=>{
                const target = i+(direction==="up"?-1:1);
                const disabled = target<0 || target>=draft.blocks.length;
                return <button key={direction} className="desk-link" aria-disabled={disabled} data-move={direction}
                  onClick={()=>{
                    if (disabled) return;
                    change({blocks:moved(draft.blocks,i,target)},kinds[block.type]+" moved to position "+(target+1)+". Unsaved.");
                    focus(block.id,"[data-move="+direction+"]");
                  }}>Move {direction}</button>;
              })}
            </div>
          </div>
          <BlockFields block={block} upload={upload} edit={value=>change({blocks:draft.blocks.map(b=>b.id===block.id?value:b)})}/>
          <div className="cut-header">
            <label className="check"><input type="checkbox" checked={block.visible}
              onChange={()=>change({blocks:draft.blocks.map(b=>b===block?{...b,visible:!b.visible}:b)})} /> Show in case study</label>
            <button className="desk-link" onClick={()=>{
              if(confirm("Remove this block from the draft?")) change({blocks:draft.blocks.filter(b=>b!==block)});
            }}>Remove block</button>
          </div>
        </div>)}
        <h3>Add a block</h3>
        <div className="block-picker">{(Object.keys(kinds) as Kind[]).map(type=>
          <button key={type} disabled={draft.blocks.length>=80} onClick={()=>{
            const block = newBlock(type);
            change({blocks:[...draft.blocks,block]});
            focus(block.id,".input-line input, .asset button, .field-stack button");
          }}><span aria-hidden>+</span> {kinds[type]}</button>)}</div>
      </section>
      {id && <div className="controls">
        {live && <button className="desk-link" disabled={dirty} onClick={()=>run("unpublish")}>Unpublish</button>}
        <button className="desk-link" onClick={()=>run("delete")}>Delete project</button>
      </div>}
    </fieldset>
    <div className="action-dock">
      {error ? <p role="alert">{error}</p> : <p role="status">{status}{dirty && " · Save to preview"}</p>}
      <div className="controls">
        <button className="desk-link" disabled={!id || dirty || pending} onClick={()=>{setPhone(window.innerWidth < 760); setViewing(true); preview.current?.showModal();}}>Preview draft</button>
        <button className="desk-link" disabled={pending || (!dirty && !!id)} onClick={()=>run("save")}>Save draft</button>
        <button className="desk-link desk-primary" disabled={!id || pending || dirty} onClick={()=>run("publish")}>Publish</button>
      </div>
    </div>
    <dialog ref={preview} className="draft-screen" onClose={()=>setViewing(false)} aria-label="Private preview" data-lenis-prevent="">
      <div className="controls">
        <button className="desk-link" aria-pressed={!phone} onClick={()=>setPhone(false)}>Desktop</button>
        <button className="desk-link" aria-pressed={phone} onClick={()=>setPhone(true)}>Phone</button>
        <button className="desk-link" onClick={()=>preview.current?.close()}>Close</button>
      </div>
      <div className="proof-viewport">{viewing && id && <iframe title="Saved draft" key={version} data-phone={phone} src={"/admin/project-files/"+id+"/preview?v="+version} />}</div>
    </dialog>
  </div>;
}
