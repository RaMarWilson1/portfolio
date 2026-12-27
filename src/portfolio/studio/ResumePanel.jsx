import React, { useCallback, useEffect, useRef, useState } from "react";
import { RESUME_ROLES, RESUME_MAX_BYTES, roleFor } from "../../content/resumeCatalog";
import { C, btn, card, fresh, ghostBtn, h2, hint, input, label, listHead, statusStyle } from "./shared";

const monthNow=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;};
const blank=()=>({roleId:"full-stack",title:roleFor("full-stack").title,month:monthNow(),description:"",mode:"featured",publicConfirmed:false});
function toBase64(file) {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result).split(",")[1]||"");
    reader.onerror=()=>reject(new Error("Could not read that PDF."));
    reader.readAsDataURL(file);
  });
}
const fieldStyle={...label,marginTop:16};

export default function ResumePanel({request}) {
  const [catalog,setCatalog]=useState(null);
  const [listError,setListError]=useState("");
  const [form,setForm]=useState(blank);
  const [file,setFile]=useState(null);
  const selectedFile=useRef(null);
  const [selected,setSelected]=useState("");
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");
  const set=(key)=>(e)=>setForm(f=>({...f,[key]:e.target.value}));
  const load=useCallback(async()=>{
    const data=await request(fresh("/api/resumes"));
    if(!data.featured||!Array.isArray(data.entries))throw new Error("Malformed résumé library");
    setCatalog(data);setListError("");
    return data;
  },[request]);
  useEffect(()=>{load().catch(err=>setListError(`Could not load résumé library: ${err.message}`));},[load]);
  async function publish(e){
    e.preventDefault();
    if(busy)return;
    if(!file||file.size>RESUME_MAX_BYTES||!file.name.toLowerCase().endsWith(".pdf"))return setStatus("Failed: choose a PDF up to 2.5 MB.");
    if(!form.publicConfirmed)return setStatus("Failed: confirm the file is ready for public use.");
    setBusy(true);setStatus("Publishing résumé…");
    try{
      const result=await request("/api/resumes",{method:"POST",body:{action:"upload",...form,pdfBase64:await toBase64(file)}});
      if(!result.ok||!result.catalog)throw new Error("Publication receipt unavailable.");
      setCatalog(result.catalog);setForm(blank());setFile(null);
      if(selectedFile.current)selectedFile.current.value="";
      try{
        const verified=await load();
        const expected=result.catalog.featuredId;
        setStatus(verified.featuredId===expected && verified.entries.length===result.catalog.entries.length
          ? "Published and verified. Your résumé library is updated."
          : "Saved. The public library is syncing; refresh the list before uploading again.");
      }catch{setStatus("Saved. Could not verify the public readback yet; refresh the list before uploading again.");}
    }catch(err){setStatus(`Failed: ${err.message}`);}
    finally{setBusy(false);}
  }
  async function feature(){
    if(busy||!selected)return;
    setBusy(true);setStatus("Setting featured résumé…");
    try{
      const result=await request("/api/resumes",{method:"POST",body:{action:"feature",targetId:selected}});
      if(!result.ok||!result.catalog)throw new Error("Publication receipt unavailable.");
      setCatalog(result.catalog);
      try{
        const verified=await load();
        setStatus(verified.featuredId===selected?"Featured résumé updated and verified.":"Saved. The public library is syncing; refresh the list soon.");
      }catch{setStatus("Saved. Could not verify the public readback yet; refresh the list soon.");}
    }catch(err){setStatus(`Failed: ${err.message}`);}
    finally{setBusy(false);}
  }
  return (
    <section style={card} id="studio-resumes" aria-labelledby="studio-resumes-heading">
      <h2 id="studio-resumes-heading" style={h2}>Résumés</h2>
      <p style={hint}>Publish a PDF to your public résumé page, mark it current or feature it at the top. Earlier versions stay in the archive. No deployment needed.</p>
      {catalog && (
        <div style={{border:`1px solid ${C.line}`,borderRadius:12,padding:14,marginBottom:18}}>
          <span style={label}>Featured now · {catalog.entries.length} documents</span>
          <strong>{catalog.featured.title}</strong><div style={{color:C.muted,fontSize:13,marginTop:4}}>{catalog.featured.date}</div>
          <a href="/resume" target="_blank" rel="noopener noreferrer" style={{color:C.gold,fontSize:13,display:"inline-block",marginTop:10}}>View résumé page ↗</a>
        </div>
      )}
      {listError&&<p role="alert" style={statusStyle("Could not")}>{listError}</p>}
      <form onSubmit={publish}>
        <label htmlFor="resume-file" style={fieldStyle}>Résumé PDF (max 2.5 MB)</label>
        <input ref={selectedFile} id="resume-file" style={input} required type="file" accept=".pdf,application/pdf" disabled={busy} onChange={e=>setFile(e.target.files?.[0]||null)} />
        <label htmlFor="resume-role" style={fieldStyle}>Role</label>
        <select id="resume-role" style={input} value={form.roleId} onChange={e=>{const role=roleFor(e.target.value);setForm(f=>({...f,roleId:role.id,title:role.title}));}}>
          {RESUME_ROLES.map(role=><option key={role.id} value={role.id}>{role.title}</option>)}
        </select>
        <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
          <div style={{flex:"2 1 220px"}}>
            <label htmlFor="resume-title" style={fieldStyle}>Public title</label>
            <input id="resume-title" required maxLength={100} style={input} value={form.title} onChange={set("title")} />
          </div>
          <div style={{flex:"1 1 160px"}}>
            <label htmlFor="resume-month" style={fieldStyle}>Version month</label>
            <input id="resume-month" required type="month" style={input} value={form.month} onChange={set("month")} />
          </div>
        </div>
        <label htmlFor="resume-description" style={fieldStyle}>Short description (optional)</label>
        <textarea id="resume-description" maxLength={250} style={{...input,minHeight:64,resize:"vertical"}} value={form.description} onChange={set("description")} placeholder="Backend, APIs, infrastructure, and production systems." />
        <label htmlFor="resume-mode" style={fieldStyle}>Placement</label>
        <select id="resume-mode" style={input} value={form.mode} onChange={set("mode")}>
          <option value="featured">Featured + current for role</option>
          <option value="current">Current for role (archive its previous version)</option>
          <option value="archive">Archive only</option>
        </select>
        <p style={{...hint,marginTop:7,marginBottom:12}}>A new current version of the already-featured role also becomes featured, so the latest résumé link never falls behind.</p>
        <label style={{display:"flex",gap:10,alignItems:"flex-start",fontSize:13,color:C.ink,lineHeight:1.5,marginTop:16}}>
          <input type="checkbox" checked={form.publicConfirmed} onChange={e=>setForm(f=>({...f,publicConfirmed:e.target.checked}))} required />
          I have checked this PDF for private information and want it publicly viewable and downloadable.
        </label>
        <button type="submit" style={{...btn,marginTop:18,opacity:busy||!catalog?0.6:1}} disabled={busy||!catalog}>{busy?"Working…":"Publish résumé"}</button>
      </form>
      <span style={listHead}>Set a featured résumé</span>
      <p style={hint}>Select any existing version to pin at the top and make current for its role. The previous version remains available.</p>
      <label htmlFor="resume-existing" style={label}>Existing document</label>
      <select id="resume-existing" style={input} value={selected} onChange={e=>setSelected(e.target.value)} disabled={!catalog||busy}>
        <option value="">Choose a version…</option>
        {catalog?.entries.map(r=><option key={r.id} value={r.id}>{r.title} · {r.date}{r.featured?" (featured)":r.current?" (current)":""}{r.description?" — "+r.description:""}</option>)}
      </select>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:14}}>
        <button type="button" style={{...ghostBtn,opacity:!selected||busy?0.6:1}} disabled={!selected||busy} onClick={feature}>Set featured</button>
        <button type="button" style={ghostBtn} disabled={busy} onClick={()=>load().catch(e=>setListError(e.message))}>Refresh list</button>
      </div>
      {status&&<p role="status" style={statusStyle(status)}>{status}</p>}
    </section>
  );
}
