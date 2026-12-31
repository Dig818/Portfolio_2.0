"use client";

import { useRef, type ReactNode } from "react";
import { uploadMB } from "./upload-limit";
import Image from "next/image";
import { emptyImage, mediaURL, type Block, type Picture } from "../../projects/model";

export function Field({label, value, change, long = false, hint}: {
  label: string; value: string; change: (value:string)=>void; long?: boolean; hint?: string;
}) {
  return <label className="input-line">{label}
    {long ? <textarea rows={5} value={value} onChange={e => change(e.target.value)} />
      : <input value={value} onChange={e => change(e.target.value)} />}
    {hint && <small>{hint}</small>}
  </label>;
}

type Upload = (file:File, done:(name:string, audio:boolean)=>void)=>void;
function Asset({file, kind, change, upload, cover}: { cover?:boolean;
  file:string; kind:"image"|"video"|"captions"; change:(path:string,audio:boolean)=>void; upload:Upload;
}) {
  const input = useRef<HTMLInputElement>(null);
  const formats = {image:"image/jpeg,image/png,image/webp",video:"video/mp4",captions:".vtt"};
  return <div className="asset">
    {!cover && file && kind === "image" && <Image unoptimized width={420} height={270} src={mediaURL(file,true)} alt="" />}
    {file && kind === "video" && <video controls preload="metadata" src={mediaURL(file,true)} aria-label="Uploaded video" />}
    <input ref={input} hidden type="file" accept={formats[kind]} aria-label={kind} onChange={event=>{
      const next = event.target.files?.[0];
      event.target.value = "";
      if (next) upload(next,change);
    }}/>
    <div className="controls">
      <button className="desk-link" onClick={()=>input.current?.click()}>{file ? "Replace" : "Upload"} {kind}</button>
      {file && <button className="desk-link" onClick={()=>change("",false)}>Remove {kind}</button>}
    </div>
    <small>{kind==="image"?`JPEG, PNG or WebP · ${uploadMB} MB`:kind==="video"?`H.264 MP4 · ${uploadMB} MB`:"English WebVTT · 250 KB"}</small>
  </div>;
}

export function Photo({item, edit, upload, cover}: {
  item:Picture; edit:(value:Picture)=>void; upload:Upload; cover?:boolean;
}) {
  return <div className="photo-input">
    <Asset cover={cover} file={item.file} kind="image" upload={upload} change={file=>edit({...item,file,alt:file ? item.alt : ""})}/>
    <div className="field-stack">
      <Field label={cover ? "Cover alt text" : "Alt text"} value={item.alt} change={alt=>edit({...item,alt})} />
      {!cover && <Field label="Caption" value={item.caption} change={caption=>edit({...item,caption})} />}
    </div>
  </div>;
}

export function moved<T>(items:T[], index:number, destination:number) {
  const result = items.slice();
  result.splice(destination,0,...result.splice(index,1));
  return result;
}

function Items<T>({items, name, add, update, render}: {
  items:T[]; name:string; add:()=>T; update:(next:T[])=>void;
  render:(item:T, edit:(value:T)=>void)=>ReactNode;
}) {
  return <div className="field-stack">
    {items.map((item,i)=><fieldset className="item-edit" key={i}>
      <legend>{name} {i+1}</legend>
      {render(item,value=>update(items.map((original,j)=>i===j?value:original)))}
      <div className="controls">
        <button className="mini" disabled={!i} aria-label={"Move "+name+" up"} onClick={()=>update(moved(items,i,i-1))}>↑</button>
        <button className="mini" disabled={i===items.length-1} aria-label={"Move "+name+" down"} onClick={()=>update(moved(items,i,i+1))}>↓</button>
        <button className="desk-link" onClick={()=>update(items.filter((_,j)=>i!==j))}>Remove item</button>
      </div>
    </fieldset>)}
    <button className="desk-link" disabled={items.length>=24} onClick={()=>update([...items,add()])}>+ Add {name}</button>
  </div>;
}

export function BlockFields({block:b,edit,upload}: {block:Block;edit:(block:Block)=>void;upload:Upload}) {
  switch(b.type) {
    case "text": return <>
      <Field label="Heading" value={b.heading} change={heading=>edit({...b,heading})} />
      <Field label="Body text" long value={b.body} change={body=>edit({...b,body})} />
    </>;
    case "image": return <Photo item={b} edit={value=>edit({...b,...value})} upload={upload}/>;
    case "gallery": return <Items items={b.items} name="image" add={()=>emptyImage} update={items=>edit({...b,items})}
      render={(item,change)=><Photo item={item} edit={change} upload={upload}/>} />;
    case "links": return <Items items={b.items} name="link" add={()=>({label:"",url:""})} update={items=>edit({...b,items})}
      render={(item,change)=><div className="fields">
        <Field label="Link label" value={item.label} change={label=>change({...item,label})} />
        <Field label="Destination URL" value={item.url} change={url=>change({...item,url})} />
      </div>} />;
    case "palette": return <Items items={b.items} name="color" add={()=>({color:"",name:""})} update={items=>edit({...b,items})}
      render={(item,change)=><div className="fields">
        <Field label="Color name" value={item.name} change={name=>change({...item,name})} />
        <Field label="Hex value" hint="Use # followed by six hex digits." value={item.color} change={color=>change({...item,color})} />
        {/^#[a-f0-9]{6}$/i.test(item.color) && <span className="paint" style={{backgroundColor:item.color}} />}
      </div>} />;
    case "video": return <>
      <Asset kind="video" file={b.file} upload={upload} change={(file,speech)=>edit({...b,file,speech,captions:""})} />
      <Field label="Video description" value={b.description} change={description=>edit({...b,description})} />
      <label className="check"><input type="checkbox" checked={b.speech} onChange={e=>edit({...b,speech:e.target.checked})}/> Audio needs captions</label>
      <Asset kind="captions" file={b.captions} upload={upload} change={captions=>edit({...b,captions})} />
    </>;
  }
}
