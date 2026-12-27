// Deterministic catalogue shared by Studio, public résumé page, and API.
// The static archive is the fallback; immutable Blob events add new PDFs
// and explicit featured/current selections without modifying old versions.
import { FEATURED_RESUME, RESUME_GROUPS, RESUME_RELEASE } from "./resumes.js";
import { ARCHIVE_GROUPS } from "./resumeArchive.js";

export const RESUME_ROLES = [
  ["full-stack", "Full-Stack Software Engineer", "Engineering"],
  ["software-engineer", "Software Engineer", "Engineering"],
  ["founding-engineer", "Startup / Founding Engineer", "Engineering"],
  ["front-end", "Front-End Engineer", "Engineering"],
  ["back-end", "Back-End Engineer", "Engineering"],
  ["mobile", "Mobile Engineer", "Engineering"],
  ["data-engineer", "Data Engineer", "Engineering"],
  ["devops", "DevOps / Platform Engineer", "Engineering"],
  ["product-engineer", "Product Engineer", "Product Engineering"],
  ["product-manager", "Technical Product Manager", "Product Management"],
  ["customer-service", "Customer Service & Hospitality", "Customer Service & Hospitality"],
  ["professional-profile", "Professional Profile / CV", "Professional Profile"],
  ["other", "Other", "Other"],
].map(([id,title,category]) => ({id,title,category}));
export const roleFor = (id) => RESUME_ROLES.find((role) => role.id === id);
export const RESUME_MAX_BYTES = 2_500_000;
export const MONTH_RE = /^(19\d{2}|20\d{2})-(0[1-9]|1[0-2])$/;
export const SHA_RE = /^[a-f0-9]{64}$/;
export const EVENT_ID_RE = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export const monthLabel = (month) => new Intl.DateTimeFormat("en-US", {month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(month + "-01T00:00:00Z"));
const monthFromLabel = (label) => new Date(Date.parse(label + " 1 UTC")).toISOString().slice(0,7);
const groupOrder = ["Engineering", "Product Engineering", "Product Management", "Customer Service & Hospitality", "Professional Profile", "Other"];
const archiveRole = (r, category) => {
  if (r.id.startsWith("full-stack")) return "full-stack";
  if (r.id.startsWith("founding-engineer")) return "founding-engineer";
  if (category === "Product Engineering") return "product-engineer";
  if (category === "Product Management") return "product-manager";
  if (category === "Customer Service & Hospitality") return "customer-service";
  if (category === "Professional Profile") return "professional-profile";
  return "software-engineer";
};
const seedEntry = (r, roleId, category, date, current) => ({
  ...r, roleId, category, month:monthFromLabel(date),date,
  pages:r.pages || 1, current, source:"seed",
});
const currentSeeds = [
  seedEntry(FEATURED_RESUME, "full-stack", "Engineering", RESUME_RELEASE, true),
  ...RESUME_GROUPS.flatMap(g => g.resumes.map(r => seedEntry(r, r.id, roleFor(r.id)?.category || g.title, RESUME_RELEASE, true))),
];
const archiveSeeds = ARCHIVE_GROUPS.flatMap(g => g.resumes.map(r=>seedEntry(r,archiveRole(r,g.title),g.title,r.date,false)));
const seeds=[...currentSeeds,...archiveSeeds];

export function validPdfUrl(href,sha) {
  if (typeof href!=="string" || typeof sha!=="string" || !SHA_RE.test(sha)) return false;
  try {
    const u=new URL(href);
    return u.protocol==="https:" && /^[a-z0-9-]+\.public\.blob\.vercel-storage\.com$/.test(u.hostname) &&
      u.pathname===`/resumes/${sha}.pdf` && !u.username && !u.password && !u.port && !u.search && !u.hash;
  } catch {return false;}
}
export function validEvent(e) {
  if (!e || typeof e.eventId!=="string" || !EVENT_ID_RE.test(e.eventId) || typeof e.createdAt!=="string" || !Number.isFinite(Date.parse(e.createdAt))) return false;
  if (e.kind==="feature") return typeof e.targetId==="string" && e.targetId.length<=80;
  if (e.kind!=="upload") return false;
  const r=e.resume;
  return !!r && typeof r.sha256==="string" && SHA_RE.test(r.sha256) && r.id===`upload-${r.sha256}` &&
    !!roleFor(r.roleId) && typeof r.month==="string" && MONTH_RE.test(r.month) &&
    typeof r.title==="string" && r.title.trim().length>0 && r.title.length<=100 &&
    typeof r.description==="string" && r.description.length<=250 &&
    Number.isInteger(r.pages) && r.pages>0 && r.pages<=20 &&
    validPdfUrl(r.href,r.sha256) && ["featured","current","archive"].includes(e.mode);
}
function groupsFor(records) {
  return groupOrder.map(title=>({title,resumes:records.filter(r=>r.category===title)})).filter(g=>g.resumes.length);
}

export function composeResumeCatalog(events=[]) {
  const all = new Map(seeds.map(r=>[r.id,{...r}]));
  const latest = new Map(currentSeeds.map(r=>[r.roleId,r.id]));
  const hashes=new Set(seeds.map(r=>r.sha256));
  let featuredId=FEATURED_RESUME.id;
  const sorted=events.filter(validEvent).slice().sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.eventId.localeCompare(b.eventId));
  for(const e of sorted) {
    if(e.kind==="upload") {
      const r=e.resume;
      if(all.has(r.id)||hashes.has(r.sha256)) continue;
      hashes.add(r.sha256);
      const role=roleFor(r.roleId);
      const entry={id:r.id,sha256:r.sha256,roleId:r.roleId,month:r.month,title:r.title,description:r.description,pages:r.pages,href:r.href,category:role.category,date:monthLabel(r.month),filename:`RaMar-Wilson-${r.roleId}-${r.month}.pdf`,source:"upload",downloadHref:r.href+"?download=1"};
      all.set(entry.id,entry);
      if(e.mode!=="archive"){
        const old = latest.get(entry.roleId);
        latest.set(entry.roleId,entry.id);
        if(e.mode==="featured" || old===featuredId) featuredId=entry.id;
      }
    } else {
      const r=all.get(e.targetId);
      if(r) {latest.set(r.roleId,r.id);featuredId=r.id;}
    }
  }
  const entries=[...all.values()].map(r=>({...r,current:latest.get(r.roleId)===r.id,featured:r.id===featuredId}));
  entries.sort((a,b)=>b.month.localeCompare(a.month) || Number(b.featured)-Number(a.featured) || a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  const featured=entries.find(r=>r.featured);
  return {
    featured, featuredId,
    currentGroups:groupsFor(entries.filter(r=>r.current&&!r.featured)),
    archiveGroups:groupsFor(entries.filter(r=>!r.current&&!r.featured)),
    entries,
  };
}
