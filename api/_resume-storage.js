import { list, put, head, BlobNotFoundError } from "@vercel/blob";
import { createHash } from "node:crypto";
import { validEvent, validPdfUrl, SHA_RE, EVENT_ID_RE } from "../src/content/resumeCatalog.js";

const prefix = "resumes/_event-";
const token = () => process.env.BLOB_READ_WRITE_TOKEN;

export async function readResumeEvents() {
  if (!token()) throw new Error("Résumé storage is unavailable");
  const blobs=[];
  let cursor;
  do {
    const page=await list({prefix,limit:1000,cursor,token:token()});
    blobs.push(...page.blobs);
    cursor=page.hasMore?page.cursor:undefined;
  } while(cursor);
  const relevant=blobs.filter(b=>b.pathname.startsWith(prefix)&&b.pathname.endsWith(".json")&&EVENT_ID_RE.test(b.pathname.slice(prefix.length,-5)));
  // Fail closed on storage errors rather than silently dropping the latest selection.
  return Promise.all(relevant.map(async b=>{
    const url=new URL(b.url);
    if(url.protocol!=="https:"||!url.hostname.endsWith(".public.blob.vercel-storage.com")||url.pathname!=="/"+b.pathname) throw new Error("Invalid résumé event origin");
    const response=await fetch(url,{signal:AbortSignal.timeout(5000)});
    if(!response.ok) throw new Error("Résumé event unavailable");
    const event=await response.json();
    if(!validEvent(event)||event.eventId!==b.pathname.slice(prefix.length,-5)) throw new Error("Invalid résumé event");
    return event;
  }));
}

export async function storeResumePDF(bytes,sha) {
  if(!token()||!SHA_RE.test(sha)) throw new Error("Invalid résumé storage request");
  const pathname=`resumes/${sha}.pdf`;
  // Immutable, content-addressed objects; if a prior attempt uploaded bytes but
  // did not commit its event, a retry resumes using the same verified file.
  let blob,recovered=false;
  try {blob=await head(pathname,{token:token()});recovered=true;}
  catch(err){if(!(err instanceof BlobNotFoundError))throw err;}
  if(!blob) {
    try {blob=await put(pathname,bytes,{access:"public",contentType:"application/pdf",token:token(),addRandomSuffix:false,allowOverwrite:false,cacheControlMaxAge:31536000});}
    catch(err){
      try{blob=await head(pathname,{token:token()});recovered=true;}catch{throw err;}
    }
  }
  if(!validPdfUrl(blob.url,sha)|| (blob.size!==undefined && blob.size!==bytes.length) || (blob.contentType && blob.contentType!=="application/pdf")) throw new Error("Unexpected résumé object metadata");
  if(recovered){
    const response=await fetch(blob.url,{signal:AbortSignal.timeout(8000)});
    if(!response.ok)throw new Error("Previously uploaded PDF unavailable");
    const actual=Buffer.from(await response.arrayBuffer());
    if(actual.length!==bytes.length||createHash("sha256").update(actual).digest("hex")!==sha)throw new Error("Previously stored PDF does not match");
  }
  return blob.url;
}

export async function writeResumeEvent(event) {
  if(!token()||!validEvent(event)) throw new Error("Invalid résumé event");
  await put(prefix+event.eventId+".json",JSON.stringify(event),{access:"public",contentType:"application/json",token:token(),addRandomSuffix:false,allowOverwrite:false,cacheControlMaxAge:31536000});
}
