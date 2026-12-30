"use client";

import { useEffect, useRef, useState } from "react";

export function useDraftGuard(dirty:boolean) {
  useEffect(()=>{
    if (!dirty) return;
    function warn(e:BeforeUnloadEvent){ e.preventDefault(); e.returnValue = true; }
    function leave(e:MouseEvent){
      if ((e.target as HTMLElement).closest('a[href]:not([target]):not([href^="#"])') && !confirm("Discard your unsaved changes?")) e.preventDefault();
    }
    window.addEventListener("beforeunload",warn);
    document.addEventListener("click",leave,true);
    return ()=>{window.removeEventListener("beforeunload",warn);document.removeEventListener("click",leave,true);};
  },[dirty]);
}

export function DraftPreview({src,disabled}:{src:string;disabled:boolean}) {
  const [phone,setPhone] = useState(false);
  const [viewing,setViewing] = useState(false);
  const preview = useRef<HTMLDialogElement>(null);

  return <>
    <button className="desk-link" disabled={disabled} onClick={()=>{setPhone(window.innerWidth < 760); setViewing(true); preview.current?.showModal();}}>Preview draft</button>
    <dialog ref={preview} className="draft-screen" onClose={()=>setViewing(false)} aria-label="Private preview" data-lenis-prevent="">
      <div className="controls">
        <button className="desk-link" aria-pressed={!phone} onClick={()=>setPhone(false)}>Desktop</button>
        <button className="desk-link" aria-pressed={phone} onClick={()=>setPhone(true)}>Phone</button>
        <button className="desk-link" onClick={()=>preview.current?.close()}>Close</button>
      </div>
      <div className="proof-viewport">{viewing && <iframe title="Saved draft" key={src} data-phone={phone} src={src} />}</div>
    </dialog>
  </>;
}
