// api/_preview-read.js
// Read-only content for preview deployments, without any Blob credential.
//
// Vercel Blob has no read-only token: BLOB_READ_WRITE_TOKEN (and the OIDC
// connection) can also write and delete. So the safest preview setup holds no
// Blob credential at all. When a preview has no token, the three public read
// endpoints fetch the same JSON from production's public API, server-side, so
// preview pages still show real photos, poems and experience.
//
// Inert until the token is removed from the Preview environment: with a token
// present, previews keep reading Blob directly, exactly as before.
// Underscore = not a serverless function.

export const PRODUCTION_ORIGIN = "https://www.ramarwilson.com";

export function readsFromProduction(env = process.env) {
  return env.VERCEL_ENV === "preview" && !env.BLOB_READ_WRITE_TOKEN;
}

/**
 * Relay GET <production>/api/<name>[?<allowed query>] and send its JSON.
 * Only allowlisted query keys are forwarded; nothing from the request's
 * headers or cookies is sent to production.
 */
export async function relayFromProduction(req, res, name, allowQuery = [], fetchImpl = fetch) {
  const url = new URL(`/api/${name}`, PRODUCTION_ORIGIN);
  for (const k of allowQuery) {
    const v = req.query?.[k];
    if (typeof v === "string" && v.length <= 64) url.searchParams.set(k, v);
  }
  try {
    const r = await fetchImpl(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) });
    const body = await r.json().catch(() => null);
    if (!r.ok || !body || typeof body !== "object") {
      return res.status(502).json({ error: "Content is unavailable on this preview right now." });
    }
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=600");
    return res.status(200).json(body);
  } catch (err) {
    console.error(`${name}: preview relay failed:`, err?.message || err);
    return res.status(502).json({ error: "Content is unavailable on this preview right now." });
  }
}
