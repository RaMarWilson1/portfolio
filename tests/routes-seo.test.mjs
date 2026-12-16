import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { ROUTES, metaFor, headTags } from "../src/content/seo.js";
import { SITE } from "../src/content/site.js";
import { hashToId } from "../src/portfolio/nav.js";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const vercel = JSON.parse(read("vercel.json"));
const paths = Object.keys(ROUTES).filter((p) => p !== "/");

test("every public route has a rewrite to its own HTML, before the catch-all", () => {
  const sources = vercel.rewrites.map((r) => r.source);
  const catchAll = sources.indexOf("/:path*");
  assert.ok(catchAll > -1);
  for (const p of paths) {
    const i = sources.indexOf(p);
    assert.ok(i > -1 && i < catchAll, `${p} rewrite before catch-all`);
    assert.equal(vercel.rewrites[i].destination, `${p}.html`);
  }
});

test("sitemap lists exactly the public routes, on the canonical origin", () => {
  const sitemap = read("public/sitemap.xml");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, Object.keys(ROUTES).map((p) => SITE.url + p));
  assert.match(read("public/robots.txt"), new RegExp(`Sitemap: ${SITE.url}/sitemap.xml`));
});

test("/2026 metadata: canonical, social image on disk, trailing slash normalised", () => {
  const m = metaFor("/2026/");
  assert.equal(m.canonical, `${SITE.url}/2026`);
  assert.ok(existsSync(new URL("../public" + m.image, import.meta.url)), "og image exists");
  const head = headTags("/2026");
  assert.match(head, /<title>Fail\. Grow\. Conquer\./);
  assert.match(head, /og:image" content="https:\/\/www\.ramarwilson\.com\/og\/2026\.jpg"/);
  assert.doesNotMatch(head, /noindex/);
});

test("studio is never indexed, with or without a trailing slash", () => {
  assert.equal(metaFor("/studio").noindex, true);
  assert.equal(metaFor("/studio/").noindex, true);
  const h = vercel.headers.find((x) => x.source.startsWith("/studio"));
  assert.equal(h.source, "/studio/:path*");
  assert.ok(h.headers.some((x) => x.key === "X-Robots-Tag" && /noindex/.test(x.value)));
  assert.match(read("public/robots.txt"), /Disallow: \/studio/);
});

test("malformed hashes don't throw", () => {
  assert.equal(hashToId("#work"), "work");
  assert.equal(hashToId("#caf%C3%A9"), "café");
  assert.equal(hashToId("#%E0%A4%A"), "%E0%A4%A");
  assert.equal(hashToId("#%"), "%");
  assert.equal(hashToId(""), "");
});

test("CSP still allows only self-hosted scripts and images Wrapped needs", () => {
  const csp = vercel.headers[0].headers.find((h) => h.key === "Content-Security-Policy").value;
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /img-src 'self'/);
  assert.doesNotMatch(csp, /unsafe-eval/);
});

test("trailing slashes redirect to the canonical path", () => {
  assert.equal(vercel.trailingSlash, false);
});

test("served photos carry no metadata beyond orientation", async () => {
  const { readdirSync } = await import("node:fs");
  const { jpegOrientation } = await import("../src/lib/exif.js");
  const dirs = ["public/journey", "public/portrait", "public/projects"];
  for (const d of dirs) {
    for (const f of readdirSync(new URL("../" + d, import.meta.url)).filter((x) => /\.jpe?g$/i.test(x))) {
      const b = readFileSync(new URL(`../${d}/${f}`, import.meta.url));
      assert.equal(b.includes(Buffer.from("GPS")), false, `${d}/${f} has GPS text`);
      const hasExif = b.includes(Buffer.from("Exif\0\0"));
      assert.ok(!hasExif || jpegOrientation(new Uint8Array(b)) !== 1, `${d}/${f} carries Exif beyond orientation`);
    }
  }
});
