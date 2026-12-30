"use client";

import Image from "next/image";
import { useState } from "react";
import { targets, toolNames, type Area, type Site } from "../../site/model";
import { profileURL } from "../../site/paths";
import { DraftPreview, useDraftGuard } from "../draft";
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
  const identity=area==="profile";

  function change(patch:Partial<Site["profile"]> | Partial<Site["homepage"]>) {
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

  async function upload(field:"portrait"|"cv",file:File) {
    const body=new FormData();
    body.set("field",field);
    body.set("file",file);
    setBusy(true);
    setError("");
    try {
      const response=await fetch("/admin/site/upload",{method:"POST",headers:{"x-profile-upload":"1"},body});
      const result=await response.json();
      if (!response.ok || !result.name) return setError(result.error || "Upload failed.");
      change({[field]:result.name});
    } catch { setError("Upload failed. Check your connection and try again."); }
    finally { setBusy(false); }
  }

  function file(field:"portrait"|"cv",label:string) {
    return <div className="field-stack">
      <label className="input-line">{label}
        <input type="file" accept={field==="cv"?"application/pdf":"image/jpeg,image/png,image/webp"}
          onChange={event=>{
            const file=event.target.files?.[0];
            event.target.value="";
            if(file) void upload(field,file);
          }} />
      </label>
      {p[field] && <div className="controls">
        <a className="desk-link" target="_blank" rel="noopener" href={profileURL(p[field],true)}>{field==="cv"?"Download CV":"View portrait"}</a>
        <button className="desk-link" onClick={()=>change({[field]:""})}>Remove {field}</button>
      </div>}
    </div>;
  }

  type TextKey<T> = {[K in keyof T]:T[K] extends string ? K : never}[keyof T];
  function field(key:TextKey<typeof p>|TextKey<typeof h>,label:string,long=false,hint?:string) {
    return <Field label={label} value={key in p?p[key as keyof typeof p]:h[key as TextKey<typeof h>]}
      long={long} hint={hint} change={value=>change({[key]:value})} />;
  }

  return <div className="editor copy-desk">
    <div className="copy-layout">
      <aside className="pass-proof" aria-label="Pass proof">
        <div><b className="pass-brand" />{h.passTitle}</div>
        <div className="proof-image">{p.portrait && <Image unoptimized src={profileURL(p.portrait,true)} alt="" width={600} height={215}/>}</div>
        <strong>{p.first} {p.last}</strong>
        <p>{h.passRole || p.role}</p>
        <div>{p.locationCode}{p.availability && <span>{p.availability}</span>}</div>
        <div><i aria-hidden="true"/>No. {h.serial}</div>
      </aside>
      <fieldset className="editor-body" disabled={busy}>
        {identity ? <>
          <section className="story">
            <h2>Identity</h2>
            <div className="fields">{field("first","First name")}{field("last","Last name")}</div>
            {field("role","Hero role")}
            <div className="fields">{field("location","Location")}{field("zone","Time zone",false,"For the local clock, e.g. Asia/Kathmandu")}</div>
            <div className="fields">{field("locationCode","Pass location")}{field("availability","Availability",false,"Up to 18 characters. Leave blank to hide the stamp.")}</div>
          </section>
          <section className="story"><h2>Portrait & CV</h2>
            <p>Up to 4 MB each. Files stay private until you publish this profile.</p>
            {file("portrait","Portrait · JPEG, PNG or WebP")}{file("cv","CV · PDF")}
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
            <p>Name and location come from Profile. Work links go to Craft until a project is published.</p>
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
        </>}
      </fieldset>
    </div>
    <div className="action-dock">
      {error?<p role="alert">{error}</p>:<p role="status">{busy?"Working…":status}{dirty && !busy && " · Save to preview"}</p>}
      <div className="controls">
        <DraftPreview src={"/admin/"+area+"/preview?v="+version} disabled={!version || busy || dirty} />
        <button className="desk-link" disabled={busy || (!!version && !dirty)} onClick={()=>run("save")}>Save draft</button>
        <button className="desk-link desk-primary" disabled={dirty || !version || busy || status==="Published"} onClick={()=>run("publish")}>Publish</button>
      </div>
    </div>
  </div>;
}
