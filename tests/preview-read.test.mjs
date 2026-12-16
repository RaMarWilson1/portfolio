import test from "node:test";
import assert from "node:assert/strict";
import { readsFromProduction, relayFromProduction, PRODUCTION_ORIGIN } from "../api/_preview-read.js";

const fakeRes = () => {
  const r = { code: 0, body: null, headers: {} };
  r.status = (c) => ((r.code = c), r);
  r.json = (b) => ((r.body = b), r);
  r.setHeader = (k, v) => (r.headers[k] = v);
  return r;
};

test("relay is only used on previews that hold no Blob token", () => {
  assert.equal(readsFromProduction({ VERCEL_ENV: "preview" }), true);
  assert.equal(readsFromProduction({ VERCEL_ENV: "preview", BLOB_READ_WRITE_TOKEN: "x" }), false);
  assert.equal(readsFromProduction({ VERCEL_ENV: "production" }), false);
  assert.equal(readsFromProduction({}), false);
});

test("relay fetches the public production API with only allowlisted query keys", async () => {
  let seen;
  const fetchImpl = async (url, opts) => {
    seen = { url: String(url), opts };
    return { ok: true, json: async () => ({ photos: [] }) };
  };
  const res = fakeRes();
  await relayFromProduction({ query: { dims: "abc", evil: "1" }, headers: { cookie: "studio=1" } }, res, "photos", ["dims"], fetchImpl);
  assert.equal(seen.url, `${PRODUCTION_ORIGIN}/api/photos?dims=abc`);
  assert.deepEqual(Object.keys(seen.opts.headers), ["accept"]); // no cookies or auth forwarded
  assert.equal(res.code, 200);
  assert.deepEqual(res.body, { photos: [] });
});

test("relay fails closed with a 502 on upstream errors", async () => {
  const res = fakeRes();
  await relayFromProduction({ query: {} }, res, "poems", [], async () => ({ ok: false, json: async () => ({}) }));
  assert.equal(res.code, 502);
  const res2 = fakeRes();
  await relayFromProduction({ query: {} }, res2, "poems", [], async () => {
    throw new Error("down");
  });
  assert.equal(res2.code, 502);
});
