// Public catalogue + stable latest PDF; all mutations require the Studio cookie,
// same-origin JSON and write limit. No external URL or pathname accepted.
import { randomUUID } from "node:crypto";
import { allowRead, requireStudio, rateLimit } from "./_studio-auth.js";
import { readsFromProduction, relayFromProduction, PRODUCTION_ORIGIN } from "./_preview-read.js";
import { composeResumeCatalog, roleFor, MONTH_RE, validPdfUrl } from "../src/content/resumeCatalog.js";
import { validateResumePDF } from "./_resume-pdf.js";
import { readResumeEvents, storeResumePDF, writeResumeEvent } from "./_resume-storage.js";

const text = (value,max) => typeof value==="string"?value.trim().slice(0,max):"";
const redirect = (res,href) => {res.setHeader("Cache-Control","no-store");res.setHeader("Location",href);return res.status(302).end();};
const storage={readEvents:readResumeEvents,storePDF:storeResumePDF,writeEvent:writeResumeEvent};

export function createResumeHandler(store=storage,{previewRelay=readsFromProduction}={}) {
  return async function handler(req,res) {
    if(req.method==="GET"||req.method==="HEAD") {
      if(!allowRead(req,res))return;
      const latest=req.query?.latest==="1";
      if(previewRelay()) {
        if(latest)return redirect(res,PRODUCTION_ORIGIN+"/api/resumes?latest=1");
        return relayFromProduction(req,res,"resumes");
      }
      res.setHeader("Cache-Control","no-store");
      try{
        const catalog=composeResumeCatalog(await store.readEvents());
        if(latest)return redirect(res,catalog.featured.href);
        return res.status(200).json(catalog);
      }catch{
        if(latest)return redirect(res,composeResumeCatalog().featured.href);
        return res.status(503).json({error:"Résumé storage is unavailable. The existing archive is still available."});
      }
    }
    if(!requireStudio(req,res,{methods:["POST"]}))return;
    if(!rateLimit(req,res,"write"))return;
    const input=req.body&&typeof req.body==="object"&&!Array.isArray(req.body)?req.body:{};
    try {
      const events=await store.readEvents();
      const catalog=composeResumeCatalog(events);
      const eventId=randomUUID(),createdAt=new Date().toISOString();
      let event;
      if(input.action==="feature"){
        const selected=catalog.entries.find(r=>r.id===input.targetId);
        if(!selected)return res.status(404).json({error:"Résumé not found."});
        if(catalog.featuredId===selected.id)return res.status(200).json({ok:true,catalog});
        event={eventId,createdAt,kind:"feature",targetId:selected.id};
      }else if(input.action==="upload"){
        const role=roleFor(input.roleId),month=input.month;
        const title=text(input.title,100)||(role?.title||"");
        const description=text(input.description,250);
        if(input.publicConfirmed!==true)return res.status(400).json({error:"Confirm that this résumé is ready to be public."});
        if(!role||typeof month!=="string"||!MONTH_RE.test(month)||!title||!["featured","current","archive"].includes(input.mode))return res.status(400).json({error:"Choose a role, résumé month, and publishing option."});
        let pdf;
        try{pdf=await validateResumePDF(input.pdfBase64);}
        catch(err){return res.status(400).json({error:err.message});}
        const duplicate=catalog.entries.find(r=>r.sha256===pdf.sha256);
        if(duplicate)return res.status(409).json({error:"This exact PDF is already in the library. Select it below to feature it."});
        const href=await store.storePDF(pdf.bytes,pdf.sha256);
        if(!validPdfUrl(href,pdf.sha256))throw new Error("Invalid stored file URL");
        event={eventId,createdAt,kind:"upload",mode:input.mode,resume:{id:`upload-${pdf.sha256}`,sha256:pdf.sha256,roleId:role.id,month,title,description,pages:pdf.pages,href}};
      }else return res.status(400).json({error:"Unsupported résumé action."});
      await store.writeEvent(event);
      return res.status(200).json({ok:true,catalog:composeResumeCatalog([...events,event])});
    }catch(err){
      console.error("resumes: save failed",err?.message || "unknown");
      return res.status(503).json({error:"Could not save the résumé. Retry without choosing a different file."});
    }
  };
}
export default createResumeHandler();
