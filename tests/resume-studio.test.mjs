import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { composeResumeCatalog, roleFor, validPdfUrl, validEvent } from "../src/content/resumeCatalog.js";
import { validateResumePDF } from "../api/_resume-pdf.js";
import { createResumeHandler } from "../api/resumes.js";
import { startSession } from "../api/_studio-auth.js";

before(()=>{
  process.env.ADMIN_UPLOAD_SECRET=randomBytes(24).toString("hex");
  delete process.env.VERCEL_ENV;
});
function response(){
  const r={statusCode:200,headers:{},body:null,ended:false};
  r.setHeader=(k,v)=>r.headers[k.toLowerCase()]=v;
  r.status=n=>{r.statusCode=n;return r;};
  r.json=x=>{r.body=x;return r;};
  r.end=()=>{r.ended=true;return r;};
  return r;
}
const baseHeaders={host:"localhost:4179",origin:"http://localhost:4179","content-type":"application/json"};
function sessionCookie(){
  const r=response();
  startSession({headers:baseHeaders},r);
  return r.headers["set-cookie"].split(";")[0];
}
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
const url=hash=>`https://test.public.blob.vercel-storage.com/resumes/${hash}.pdf`;
async function fixture({active=false}={}){
  const d=await PDFDocument.create();
  d.addPage().drawText("LOCAL TEST ONLY");
  if(active)d.addJavaScript("test","console.log('test')");
  return Buffer.from(await d.save());
}
function mock(){
  const events=[],files=new Map();
  return {events,files,
    store:{
      readEvents:async()=>events.slice(),
      storePDF:async(bytes,hash)=>{assert.equal(sha(bytes),hash);files.set(hash,bytes);return url(hash);},
      writeEvent:async(e)=>{assert.ok(validEvent(e));events.push(e);}
    }};
}
function request(method,body,headers=baseHeaders,query={}){return {method,body,headers,query};}
const upload=(pdf,mode="featured",roleId="full-stack")=>({action:"upload",roleId,month:"2027-01",title:roleFor(roleId).title,description:"Local test only",mode,publicConfirmed:true,pdfBase64:pdf.toString("base64")});

test("initial catalogue includes all 29 published documents, with one featured and four current",()=>{
  const c=composeResumeCatalog();
  assert.equal(c.entries.length,29);
  assert.equal(c.featured.id,"full-stack");
  assert.equal(c.entries.filter(x=>x.current).length,4);
  assert.equal(c.archiveGroups.flatMap(g=>g.resumes).length,25);
  assert.ok(c.entries.every(r=>r.month&&r.date&&r.sha256));
});
test("reject malformed, missing, and active-content PDFs while preserving valid bytes",async()=>{
  const b=await fixture();
  const doc=await validateResumePDF(b.toString("base64"));
  assert.equal(doc.pages,1);
  assert.equal(doc.sha256,sha(b));
  assert.deepEqual(doc.bytes,b);
  await assert.rejects(()=>validateResumePDF("abc"),/PDF/);
  await assert.rejects(()=>validateResumePDF(Buffer.from("not a pdf").toString("base64")),/PDF/);
  await assert.rejects(()=>validateResumePDF("A".repeat(3_400_000)),/PDF/);
  await assert.rejects(async()=>validateResumePDF((await fixture({active:true})).toString("base64")),/active content/);
  const attachment=await PDFDocument.create();attachment.addPage();await attachment.attach(Buffer.from("test"),"private.txt",{mimeType:"text/plain"});
  await assert.rejects(async()=>validateResumePDF(Buffer.from(await attachment.save()).toString("base64")),/active content/);
  const current=readFileSync(new URL("../public/resumes/ramar-wilson-full-stack-nov-2026.pdf",import.meta.url));
  assert.equal((await validateResumePDF(current.toString("base64"))).pages,1);
});
test("only content-addressed public Blob URLs can appear in events",()=>{
  const hash="a".repeat(64);
  assert.ok(validPdfUrl(url(hash),hash));
  for(const bad of ["https://example.com/resumes/"+hash+".pdf","http://test.public.blob.vercel-storage.com/resumes/"+hash+".pdf",url(hash)+"?x=1","https://test.public.blob.vercel-storage.com/resumes/other.pdf","javascript:alert(1)"])assert.equal(validPdfUrl(bad,hash),false);
  assert.equal(validEvent({eventId:randomUUID(),createdAt:new Date().toISOString(),kind:"upload",mode:"featured",resume:{sha256:hash,id:"upload-"+hash,roleId:"full-stack",month:"2027-01",title:"Test",description:"",pages:1,href:"https://evil.example/file.pdf"}}),false);
});
test("Studio authorization and publication confirmation are server-side, with no writes on rejection",async()=>{
  const m=mock();const handler=createResumeHandler(m.store,{previewRelay:()=>false});
  const payload=upload(await fixture());
  let r=response();await handler(request("POST",payload),r);assert.equal(r.statusCode,401);
  const headers={...baseHeaders,cookie:sessionCookie()};
  r=response();await handler(request("POST",payload,{...headers,origin:"https://evil.example"}),r);assert.equal(r.statusCode,403);
  r=response();await handler(request("POST",{...payload,publicConfirmed:false},headers),r);assert.equal(r.statusCode,400);
  r=response();await handler(request("POST",{...payload,roleId:"unknown"},headers),r);assert.equal(r.statusCode,400);
  r=response();await handler(request("POST",{...payload,month:["2027-01"]},headers),r);assert.equal(r.statusCode,400);
  r=response();await handler(request("POST",{...payload,pdfBase64:"RkFLRQ=="},headers),r);assert.equal(r.statusCode,400);
  process.env.VERCEL_ENV="preview";
  try{r=response();await handler(request("POST",payload,headers),r);assert.equal(r.statusCode,403);}
  finally{delete process.env.VERCEL_ENV;}
  assert.equal(m.files.size,0);assert.equal(m.events.length,0);
});
test("publish, promote, retain older versions, deduplicate, and resolve latest URL",async()=>{
  const m=mock(), handler=createResumeHandler(m.store,{previewRelay:()=>false}), headers={...baseHeaders,cookie:sessionCookie()};
  const pdf=await fixture(),p=upload(pdf);
  let r=response();await handler(request("POST",p,headers),r);assert.equal(r.statusCode,200);assert.equal(m.files.size,1);
  const id="upload-"+sha(pdf);
  assert.equal(r.body.catalog.featuredId,id);assert.equal(r.body.catalog.entries.length,30);
  assert.equal(r.body.catalog.entries.find(x=>x.id==="full-stack").current,false);
  r=response();await handler(request("GET",null,baseHeaders),r);
  assert.equal(r.body.featuredId,id);
  r=response();await handler(request("GET",null,baseHeaders,{latest:"1"}),r);
  assert.equal(r.statusCode,302);assert.equal(r.headers.location,url(sha(pdf)));assert.equal(r.headers["cache-control"],"no-store");
  r=response();await handler(request("POST",p,headers),r);assert.equal(r.statusCode,409);assert.equal(m.files.size,1);
  const seed=readFileSync(new URL("../public/resumes/ramar-wilson-full-stack-nov-2026.pdf",import.meta.url));
  r=response();await handler(request("POST",upload(seed),headers),r);assert.equal(r.statusCode,409);
  r=response();await handler(request("POST",{action:"feature",targetId:"full-stack"},headers),r);assert.equal(r.statusCode,200);
  assert.equal(r.body.catalog.featuredId,"full-stack");
  assert.equal(r.body.catalog.entries.length,30);assert.ok(r.body.catalog.archiveGroups.flatMap(g=>g.resumes).some(x=>x.id===id));
  r=response();await handler(request("POST",{action:"feature",targetId:"missing"},headers),r);assert.equal(r.statusCode,404);
});
test("current for a role and archive-only placement preserve one current per role",async()=>{
  const m=mock(),h=createResumeHandler(m.store,{previewRelay:()=>false}),headers={...baseHeaders,cookie:sessionCookie()};
  let r=response();const p=await fixture();await h(request("POST",upload(p,"current","product-manager"),headers),r);
  assert.equal(r.statusCode,200);assert.equal(r.body.catalog.featuredId,"full-stack");
  assert.equal(r.body.catalog.entries.find(x=>x.id==="product-manager").current,false);
  const doc=await PDFDocument.create();doc.addPage().drawText("different test");
  r=response();await h(request("POST",upload(Buffer.from(await doc.save()),"archive","customer-service"),headers),r);
  assert.equal(r.statusCode,200);assert.equal(r.body.catalog.featuredId,"full-stack");
  assert.ok(!r.body.catalog.entries.some(x=>x.roleId==="customer-service"&&x.current));
});
test("loss of storage fails closed for mutations and leaves pinned PDF reachable",async()=>{
  const h=createResumeHandler({readEvents:async()=>{throw new Error("test storage down");}},{previewRelay:()=>false});
  let r=response();await h(request("GET",null),r);assert.equal(r.statusCode,503);
  r=response();await h(request("GET",null,baseHeaders,{latest:"1"}),r);assert.equal(r.statusCode,302);assert.equal(r.headers.location,composeResumeCatalog().featured.href);
});
