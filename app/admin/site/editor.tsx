"use client";

import { PassFront } from "../../pass-front";
import Image from "next/image";
import { useState } from "react";
import { targets, toolNames, type Area, type Site, type Credential } from "../../site/model";
import { profileURL } from "../../site/paths";
import { DraftPreview, useDraftGuard } from "../draft";
import { momoDefaults } from "../../site/model";
import { Field, moved } from "../project-files/fields";
import { saveContent } from "./actions";

function Tools({names,max,change,title}:{names:string[];max:number;change:(tools:string[])=>void;title:string}) {
  return <div className="field-stack">
    <label className="input-line">{title}
      <select value="" disabled={names.length>=max} onChange={e=>change([...names,e.target.value])}>
        <option value="" disabled>{names.length>=max?"Remove a tool to add another":"Add a tool"}</option>
        {toolNames.filter(name=>!names.includes(name)).map(name=><option key={name}>{name}</option>)}
      </select>
    </label>
    <ol>{names.map((name,i)=><li className="tool-sort" key={name}>{name}
      <button aria-label={"Move up "+name} disabled={!i} onClick={()=>change(moved(names,i,i-1))}>↑</button>
      <button aria-label={"Move down "+name} disabled={i===names.length-1} onClick={()=>change(moved(names,i,i+1))}>↓</button>
      <button aria-label={"Remove "+name} disabled={names.length===1} onClick={()=>change(names.filter(n=>n!==name))}>×</button>
    </li>)}</ol>
  </div>;
}

export function SiteEditor({area,initial,version:revision,published}:{
  area:Area;initial:Site;version:number;published:boolean;
}) {
  const [site,setSite]=useState(initial);
  const [version,setVersion]=useState(revision);
  const [dirty,setDirty]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [status,setStatus]=useState(published?"Published":version?"Draft saved":"Original copy");
  useDraftGuard(dirty);
  const {profile:p,homepage:h}=site;
  const momo = h.momo ?? momoDefaults;
  const identity=area==="profile";

  function change(patch:Partial<Site[Area]>) {
    setSite(current=>({...current,[area]:{...current[area],...patch}}));
    setDirty(true);
    setStatus("Unsaved changes");
    setError("");
  }

  async function run(action:"publish"|"save") {
    if (action==="publish" && !confirm("Publish the saved "+area+" draft to your website?")) return;
    setBusy(true);
    setError("");
    try {
      const result=await saveContent(area,version,action,action==="save"?site[area]:undefined);
      if (result.error !== undefined) return setError(result.error);
      setSite({...site,[area]:result.content});
      setVersion(result.version);
      setDirty(false);
      setStatus(action==="publish"?"Published":"Draft saved");
    } catch { setError("Could not save. Check your connection and try again."); }
    finally { setBusy(false); }
  }

  async function upload(field:"portrait"|"cv"|"image"|"document",file:File,done?:(name:string)=>void) {
    if (file.size>4*1024*1024) return setError("Choose a file up to 4 MB.");
    const body=new FormData();
    body.set("field",field);
    body.set("file",file);
    setBusy(true);
    setError("");
    try {
      const response=await fetch("/admin/site/upload",{method:"POST",headers:{"x-profile-upload":"1"},body});
      const result=await response.json();
      if (!response.ok || !result.name) return setError(result.error || "Upload failed.");
      if (done) done(result.name);
      else change({[field]:result.name});
    } catch { setError("Upload failed. Check your connection and try again."); }
    finally { setBusy(false); }
  }

  function file(field:"portrait"|"cv"|"image"|"document",label:string,row?:Credential) {
    const path=field==="document"?row?.document:field==="image"?site.settings.image:p[field];
    const pdf=field==="cv" || field==="document";
    const done=row?(document:string)=>edit(row,{document}):undefined;
    return <div className="field-stack">
      <label className="input-line">{label}
        <input type="file" accept={pdf?"application/pdf":"image/jpeg,image/png,image/webp"}
          onChange={event=>{
            const file=event.target.files?.[0];
            event.target.value="";
            if(file) void upload(field,file,done);
          }} />
      </label>
      {path && <div className="controls">
        <a className="desk-link" target="_blank" rel="noopener" href={profileURL(path,true)}>{pdf?"Download PDF":"View image"}</a>
        <button className="desk-link" onClick={()=>done?done(""):change({[field]:""})}>Remove {field}</button>
      </div>}
    </div>;
  }

  type TextKey<T> = {[K in keyof T]-?:T[K] extends string ? K : never}[keyof T];
  function field(key:TextKey<typeof p>|TextKey<typeof h>,label:string,long=false,hint?:string) {
    return <Field label={label} value={key in p?p[key as keyof typeof p]:h[key as TextKey<typeof h>]}
      long={long} hint={hint} change={value=>change({[key]:value})} />;
  }

  const {entries}=site.credentials;
  const {settings}=site;
  const [notice,setNotice]=useState("");
  function edit(entry:Credential,patch:Partial<Credential>) {
    change({entries:entries.map(row=>row.id===entry.id?{...row,...patch}:row)});
  }
  function move(row:Credential,offset:number) {
    const group=entries.filter(entry=>entry.kind===row.kind);
    const target=group[group.indexOf(row)+offset];
    const next=entries.map(entry=>entry===row?target:entry===target?row:entry);
    change({entries:next});
    setNotice(row.title+" moved to position "+(group.indexOf(target)+1));
    requestAnimationFrame(()=>document.getElementById(row.id)?.focus());
  }
  return <div className="editor copy-desk">
    <div className="copy-layout">
      {area==="credentials"?<aside className="register-proof">
        <small>Public disclosure</small><h2>Education & certificates</h2>
        {entries.length===0 && <p>Hidden when published empty.</p>}
        {(["education","certificate"] as const).map(kind=>entries.filter(row=>row.kind===kind).map(row=>
          <a key={row.id} href={"#"+row.id} onClick={event=>{event.preventDefault();document.getElementById(row.id)?.focus();}}>
            <strong>{row.title || "Untitled "+kind}</strong><br/>{row.issuer} {row.date}
          </a>))}
      </aside>:area==="settings"?<aside className="register-proof">
        <small>Search preview</small><p>digdarshankhadka.com.np</p>
        <h2>{settings.title}</h2><p>{settings.description}</p>
        {settings.image && <Image unoptimized src={profileURL(settings.image,true)} width={1200} height={630} alt="Sharing image"/>}
      </aside>:<aside className="pass-proof" aria-label="Pass proof">
        <PassFront profile={p} homepage={h} preview />
      </aside>}
      <fieldset className="editor-body" disabled={busy}>
        {area==="credentials"?<>
          <output className="sr-only">{notice}</output>
          {(["education","certificate"] as const).map(kind=>{
            const group=entries.filter(row=>row.kind===kind);
            return <section className="story" key={kind}>
              <h2>{kind==="education"?"Education":"Certificates"}</h2>
              {!group.length && <p>No entries. This group stays hidden on the site.</p>}
              {group.map((row,i)=><div className="cut" key={row.id}>
                <h3 id={row.id} tabIndex={-1}>{kind==="education"?"Education":"Certificate"} {i+1}</h3>
                <Field label={kind==="education"?"Qualification":"Certificate title"} value={row.title} change={title=>edit(row,{title})} />
                <Field label={kind==="education"?"Institution":"Issuer"} value={row.issuer} change={issuer=>edit(row,{issuer})} />
                <label className="input-line">Date (optional)<input type="date" value={row.date} onChange={e=>edit(row,{date:e.target.value})}/></label>
                <Field label="Verification URL (optional)" hint="Use a public HTTPS link." value={row.url} change={url=>edit(row,{url})} />
                {file("document","Document · PDF up to 4 MB (optional)",row)}
                {kind==="certificate" && <small>The first PDF page becomes the thumbnail. Visitors can preview every page.</small>}
                <div className="controls">
                  <button className="desk-link" disabled={!i} onClick={()=>move(row,-1)}>Move up</button>
                  <button className="desk-link" disabled={i===group.length-1} onClick={()=>move(row,1)}>Move down</button>
                  <button className="desk-link" onClick={()=>{
                    if(confirm("Remove this entry from the draft? Publish to remove it from the website."))
                      change({entries:entries.filter(entry=>entry.id!==row.id)});
                  }}>Remove entry</button>
                </div>
              </div>)}
              <button className="desk-link" disabled={entries.length>=50} onClick={()=>{
                const id=crypto.randomUUID();
                change({entries:[...entries,{id,kind,title:"",issuer:"",document:"",url:"",date:""}]});
                requestAnimationFrame(()=>document.getElementById(id)?.focus());
              }}>Add {kind}</button>
            </section>;
          })}
        </>:area==="settings"?<section className="story">
          <h2>Search & sharing</h2>
          <Field label="Page title" hint="Lead with your full name and what you do." value={settings.title} change={title=>change({title})} />
          <Field label="Search description" long hint="Write a short introduction for someone discovering your work." value={settings.description} change={description=>change({description})} />
          {file("image","Social sharing image · JPEG, PNG or WebP")}
          <p>Up to 4 MB. Cropped to 1200 × 630 for shared links. Search engines can rewrite the title and description.</p>
        </section>:identity ? <>
          <section className="story">
            <h2>Identity</h2>
            <div className="fields">{field("first","First name")}{field("last","Last name")}</div>
            {field("role","Hero role")}
            <div className="fields">{field("location","Location")}{field("zone","Time zone",false,"For the local clock, e.g. Asia/Kathmandu")}</div>
            <div className="fields">{field("locationCode","Pass location")}{field("availability","Availability",false,"Up to 18 characters. Leave blank to hide the stamp.")}</div>
          </section>
          <section className="story"><h2>Portrait & CV</h2>
            <p>Up to 4 MB each. Files stay private until you publish this profile.</p>
            {file("portrait","Portrait · 4:5 recommended · JPEG, PNG or WebP")}{file("cv","CV · PDF")}
          </section>
          <section className="story"><h2>Biography</h2>
            {field("intro","Introduction",true)}{field("story","Behind the screen",true)}
          </section>
          <section className="story"><h2>Contact channels</h2>
            <p>Keep at least one channel visible. Your public email is separate from your login.</p>
            {field("email","Public email")}{field("linkedIn","LinkedIn URL")}
          </section>
        </> : <>
          <section className="story"><h2>Hero</h2>
            <p>Name and location come from Profile. Work always appears. Published projects replace the three placeholders, then extend the showcase.</p>
            {(["primary","secondary"] as const).map((key,i)=><div className="fields" key={key}>
              {field(key,i?"Secondary button":"Primary button")}
              <label className="input-line">{i?"Secondary destination":"Primary destination"}
                <select value={h[`${key}Target`]} onChange={e=>change({[`${key}Target`]:e.target.value})}>
                  {targets.map(t=><option key={t} value={t}>{t==="contact"?"Hire Me":t[0].toUpperCase()+t.slice(1)}</option>)}
                </select>
              </label>
            </div>)}
            {field("scrollLabel","Scroll hint")}
          </section>
          <section className="story"><h2>Backstage pass</h2>
            {field("passTitle","Access label")}{field("passRole","Short role",false,"Leave blank to use the hero role.")}
            {field("focus","Focus")}
            <div className="fields">{field("year","Year")}{field("serial","Serial number")}</div>
            <Tools title="Pass tools" names={h.passTools} max={4} change={passTools=>change({passTools})}/>
          </section>
          <section className="story"><h2>Manifesto</h2>{field("statement","Statement",true,"Up to 220 characters.")}</section>
          <section className="story"><h2>Craft & stack</h2>
            {field("craftTitle","Section heading")}
            {h.disciplines.map((item,index)=><div className="cut" key={index}>
              <h3>Discipline 0{index+1}</h3>
              {(["name","description","glyph","tags"] as const).map((key,i)=>
                <Field key={key} label={["Discipline","Description","Visual mark","Tool line"][i]}
                  value={item[key]} long={key==="description"}
                  change={value=>change({disciplines:h.disciplines.map((d,j)=>j===index?{...d,[key]:value}:d)})}/>)}
            </div>)}
            <Tools title="Technology strip" names={h.tools} max={toolNames.length} change={tools=>change({tools})}/>
          </section>
          <section className="story"><h2>About & hire me</h2>
            {field("aboutTitle","About heading")}
            <div className="fields">{field("contactFirst","Headline start")}{field("contactLast","Headline end")}</div>
            {field("message","Invitation",true)}{field("emailLabel","Email action")}
            {field("linkedInLabel","LinkedIn action")}{field("cvLabel","CV action")}
          </section>
          <section className="story">
            <h2>Buy Me a Momo</h2>
            <label><input type="checkbox" checked={momo.visible}
              onChange={event=>change({momo:{...momo,visible:event.target.checked}})} /> Show above the footer and in links</label>
            {(["heading","message","label","url"] as const).map((key,index)=>
              <Field key={key} label={["Heading","Support message","Button label","Buy Me a Momo URL"][index]}
                value={momo[key]} change={value=>change({momo:{...momo,[key]:value}})} />)}
          </section>
        </>}
      </fieldset>
    </div>
    <div className="action-dock">
      {error?<p role="alert">{error}</p>:<p role="status">{busy?"Working…":status}{dirty && !busy && " · Save to preview"}</p>}
      <div className="controls">
        <DraftPreview src={"/admin/"+area+"/preview?v="+version+(area==="credentials"?"#about":"")} disabled={!version || busy || dirty} />
        <button className="desk-link" disabled={busy || (!!version && !dirty)} onClick={()=>run("save")}>Save draft</button>
        <button className="desk-link desk-primary" disabled={dirty || !version || busy || status==="Published"} onClick={()=>run("publish")}>Publish</button>
      </div>
    </div>
  </div>;
}
