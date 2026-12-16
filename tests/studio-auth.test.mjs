import { test, before } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";

// A throwaway secret for this process only.
before(() => {
  process.env.ADMIN_UPLOAD_SECRET = randomBytes(24).toString("hex");
  delete process.env.STUDIO_SESSION_SECRET;
  delete process.env.VERCEL_ENV;
});

const auth = await import("../api/_studio-auth.js");

function fakeRes() {
  const res = { statusCode: 200, headers: {}, body: undefined };
  res.setHeader = (k, v) => (res.headers[k.toLowerCase()] = v);
  res.status = (c) => ((res.statusCode = c), res);
  res.json = (b) => ((res.body = b), res);
  return res;
}
const req = ({ method = "POST", headers = {} } = {}) => ({
  method,
  headers: { host: "example.test", origin: "https://example.test", "content-type": "application/json", ...headers },
});

function sessionCookie() {
  const res = fakeRes();
  auth.startSession(req(), res);
  return String(res.headers["set-cookie"]).split(";")[0]; // "studio_session=…"
}

test("malformed percent-encoding in the cookie reads as signed out, not a crash", () => {
  for (const cookie of ["studio_session=%", "studio_session=%E0%A4%A", "a=%zz; studio_session=%%%"]) {
    assert.equal(auth.readCookie({ headers: { cookie } }, "studio_session"), null);
    assert.equal(auth.getSession({ headers: { cookie } }), null);
  }
});

test("a valid session round-trips; tampered or oversized tokens don't", () => {
  const cookie = sessionCookie();
  assert.ok(auth.getSession({ headers: { cookie } }));
  const [name, value] = cookie.split("=");
  const [payload, sig] = value.split(".");
  const flipped = sig.slice(0, -1) + (sig.endsWith("A") ? "B" : "A");
  assert.equal(auth.getSession({ headers: { cookie: `${name}=${payload}.${flipped}` } }), null);
  assert.equal(auth.getSession({ headers: { cookie: `${name}=${payload}` } }), null);
  assert.equal(auth.getSession({ headers: { cookie: `${name}=${"a".repeat(5000)}.b` } }), null);
});

test("requireStudio: method, origin, session and content-type guards", () => {
  const cookie = sessionCookie();
  let res = fakeRes();
  assert.equal(auth.requireStudio(req({ method: "GET", headers: { cookie } }), res, { methods: ["POST"] }), false);
  assert.equal(res.statusCode, 405);

  res = fakeRes();
  assert.equal(auth.requireStudio(req({ headers: { cookie, origin: "https://evil.test" } }), res, { methods: ["POST"] }), false);
  assert.equal(res.statusCode, 403);

  res = fakeRes();
  assert.equal(auth.requireStudio(req(), res, { methods: ["POST"] }), false);
  assert.equal(res.statusCode, 401);

  res = fakeRes();
  assert.equal(auth.requireStudio(req({ headers: { cookie: "studio_session=%" } }), res, { methods: ["POST"] }), false);
  assert.equal(res.statusCode, 401, "malformed cookie → 401, not 500");

  res = fakeRes();
  assert.equal(auth.requireStudio(req({ headers: { cookie, "content-type": "text/plain" } }), res, { methods: ["POST"] }), false);
  assert.equal(res.statusCode, 415);

  res = fakeRes();
  assert.equal(auth.requireStudio(req({ headers: { cookie } }), res, { methods: ["POST"] }), true);
  assert.equal(res.headers["cache-control"], "no-store");
});

test("storage paths stay inside the allowed prefixes", () => {
  assert.ok(auth.isAllowedPath("photography/cars one.jpg"));
  for (const bad of ["photography/../x", "secrets/x.json", "poetry/a/b.json", "photography/", "photography/a\\b", "photography/a\u0001"]) {
    assert.equal(auth.isAllowedPath(bad), false, bad);
  }
});

test("Studio is off on preview deployments unless explicitly enabled", () => {
  assert.equal(auth.studioDisabledHere({ VERCEL_ENV: "preview" }), true);
  assert.equal(auth.studioDisabledHere({ VERCEL_ENV: "preview", STUDIO_ON_PREVIEW: "1" }), false);
  assert.equal(auth.studioDisabledHere({ VERCEL_ENV: "production" }), false);
  assert.equal(auth.studioDisabledHere({}), false);
  const prev = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = "preview";
  const res = fakeRes();
  assert.equal(auth.requireStudio(req({ headers: { cookie: sessionCookie() } }), res, { methods: ["POST"] }), false);
  assert.equal(res.statusCode, 403);
  if (prev === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = prev;
});
