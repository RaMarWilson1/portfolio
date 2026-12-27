import { PDFDocument, PDFDict, PDFArray, PDFName, PDFStream } from "pdf-lib";
import { RESUME_MAX_BYTES } from "../src/content/resumeCatalog.js";
import { createHash } from "node:crypto";

const prohibited = new Set(["JavaScript","JS","Launch","RichMedia","XFA","SubmitForm","ImportData","AA"]);
function containsActiveContent(doc) {
  const seen=new Set();
  function inspect(object) {
    if(!object || seen.has(object)) return false;
    seen.add(object);
    if(object instanceof PDFName) return prohibited.has(object.decodeText());
    if(object instanceof PDFDict) {
      // The owner's existing role-specific PDFs carry C2PA Content Credentials.
      // Permit that non-executable provenance manifest, not arbitrary attachments.
      if(object.has(PDFName.of("EF"))) {
        const name=object.get(PDFName.of("UF"))||object.get(PDFName.of("F"));
        if(name?.decodeText?.()!=="Content Credentials")return true;
      }
      return object.entries().some(([k,v])=>inspect(k)||inspect(v));
    }
    if(object instanceof PDFStream) {
      if(object.dict.get(PDFName.of("Type"))?.toString()==="/EmbeddedFile" &&
        (object.dict.get(PDFName.of("Subtype"))?.decodeText?.()!=="application/c2pa" || object.getContentsSize()>256_000))return true;
      return inspect(object.dict);
    }
    if(object instanceof PDFArray) return object.asArray().some(inspect);
    return false;
  }
  return doc.context.enumerateIndirectObjects().some(([,object])=>inspect(object));
}
export async function validateResumePDF(encoded) {
  if(typeof encoded!=="string"||encoded.length===0||encoded.length>Math.ceil(RESUME_MAX_BYTES/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) throw new Error("Choose a PDF up to 2.5 MB.");
  const bytes=Buffer.from(encoded,"base64");
  if(bytes.length>RESUME_MAX_BYTES||bytes.toString("base64")!==encoded||bytes.subarray(0,5).toString()!=="%PDF-"||!bytes.subarray(-2048).includes(Buffer.from("%%EOF"))) throw new Error("Invalid or oversized PDF.");
  let doc;
  try{doc=await PDFDocument.load(bytes,{ignoreEncryption:false,throwOnInvalidObject:true,updateMetadata:false});}
  catch{throw new Error("The PDF could not be opened. Export an unencrypted PDF and try again.");}
  const pages=doc.getPageCount();
  if(doc.isEncrypted||!Number.isInteger(pages)||pages<1||pages>20) throw new Error("Use an unencrypted PDF of 1–20 pages.");
  if(containsActiveContent(doc)) throw new Error("The PDF contains active content or attachments. Export a plain PDF first.");
  return {bytes,pages,sha256:createHash("sha256").update(bytes).digest("hex")};
}
