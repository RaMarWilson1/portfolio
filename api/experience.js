// api/experience.js
// Vercel serverless function — fetches experience entries from Vercel Blob (experience/).

import { list } from "@vercel/blob";
import { allowRead } from "./_studio-auth.js";
import { readsFromProduction, relayFromProduction } from "./_preview-read.js";

// Only well-formed entries reach the page: a bad or hand-edited blob is skipped
// rather than rendered as an empty card. Exported for tests.
export function toEntry(e, slug) {
  if (!e || typeof e !== "object" || Array.isArray(e)) return null;
  const str = (v) => (typeof v === "string" ? v : "");
  const org = str(e.org).trim();
  if (!org) return null;
  return {
    type: e.type === "community" ? "community" : "role",
    org,
    role: str(e.role),
    loc: str(e.loc),
    period: str(e.period),
    note: str(e.note),
    points: Array.isArray(e.points) ? e.points.filter((p) => typeof p === "string" && p.trim()) : [],
    order: Number.isFinite(e.order) ? e.order : 0,
    createdAt: str(e.createdAt),
    updatedAt: str(e.updatedAt),
    publishedAt: str(e.publishedAt),
    slug,
  };
}

export default async function handler(req, res) {
  if (!allowRead(req, res)) return;
  if (readsFromProduction()) return relayFromProduction(req, res, "experience");
  const { BLOB_READ_WRITE_TOKEN } = process.env;
  if (!BLOB_READ_WRITE_TOKEN) {
    console.error("experience: missing BLOB_READ_WRITE_TOKEN");
    return res.status(503).json({ error: "Experience is unavailable right now." });
  }

  try {
    // Every page of experience/ (the old single request stopped at 100 entries).
    const blobs = [];
    let cursor;
    do {
      const page = await list({ prefix: "experience/", limit: 1000, cursor, token: BLOB_READ_WRITE_TOKEN });
      blobs.push(...(Array.isArray(page?.blobs) ? page.blobs : []));
      cursor = page?.hasMore ? page.cursor : undefined;
    } while (cursor);
    const jsonBlobs = blobs.filter(
      (blob) => blob.pathname.endsWith(".json") && !(blob.pathname.split("/").pop() || "").startsWith("_")
    );

    const experience = (
      await Promise.all(
        jsonBlobs.map(async (blob) => {
          try {
            const r = await fetch(blob.url, { signal: AbortSignal.timeout(5000) });
            if (!r.ok) return null;
            return toEntry(await r.json(), blob.pathname);
          } catch {
            return null;
          }
        })
      )
    ).filter(Boolean);

    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate");
    return res.status(200).json({ experience });
  } catch (err) {
    console.error("experience: fetch failed:", err?.message || err);
    return res.status(500).json({ error: "Failed to fetch experience" });
  }
}
