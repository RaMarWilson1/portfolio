import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { FEATURED_RESUME, RESUME_GROUPS, RESUME_RELEASE } from "../src/content/resumes.js";
import { SITE } from "../src/content/site.js";
import { NAV_ITEMS } from "../src/portfolio/nav.js";

const all = [FEATURED_RESUME, ...RESUME_GROUPS.flatMap((group) => group.resumes)];
test("November résumé library features full-stack first at stable legacy URL", () => {
  assert.equal(RESUME_RELEASE, "November 2026");
  assert.equal(FEATURED_RESUME.id, "full-stack");
  assert.equal(SITE.resume, "/RaMarWilson-Resume.pdf");
  assert.equal(FEATURED_RESUME.href, "/resumes/ramar-wilson-full-stack-nov-2026.pdf");
  const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  assert.ok(config.redirects.some((r) => r.source === SITE.resume && r.destination === "/api/resumes?latest=1" && !r.permanent));
  assert.equal(NAV_ITEMS.find((item) => item.label === "Résumé").to, SITE.resumePage);
  assert.deepEqual(RESUME_GROUPS.map((group) => group.title), ["Engineering", "Product Management"]);
  assert.equal(all.length, 4);
  assert.equal(new Set(all.map((r) => r.id)).size, 4);
});
test("all four role-specific assets exist as distinct PDFs; full-stack matches the November master", () => {
  const hashes = all.map((r) => {
    const data = readFileSync(new URL("../public" + r.href, import.meta.url));
    assert.equal(data.subarray(0, 5).toString(), "%PDF-");
    return createHash("sha256").update(data).digest("hex");
  });
  assert.equal(new Set(hashes).size, 4);
  assert.equal(hashes[0], "353349d2850d56db176da4ac0d52e137e6245fe33db54d6df4884ca7d1ae1be2");
});

test("archived documents are categorized, dated, unique, and match the verified PDF bytes", async () => {
  const { ARCHIVE_GROUPS } = await import("../src/content/resumeArchive.js");
  const archived = ARCHIVE_GROUPS.flatMap((group) => group.resumes);
  const hashes = new Set(all.map((r) => createHash("sha256").update(readFileSync(new URL("../public" + r.href, import.meta.url))).digest("hex")));
  assert.equal(archived.length, 25);
  assert.equal(new Set([...all, ...archived].map((r) => r.id)).size, 29);
  assert.deepEqual(ARCHIVE_GROUPS.map((g) => g.title), ["Engineering", "Product Engineering", "Product Management", "Customer Service & Hospitality", "Professional Profile"]);
  for (const group of ARCHIVE_GROUPS) {
    let previous = Infinity;
    for (const r of group.resumes) {
      const date = Date.parse(r.date + " 1");
      assert.ok(Number.isFinite(date) && date <= previous, r.id + " chronological order");
      previous = date;
      assert.match(r.href, /^\/resumes\/archive\/[a-z0-9-]+\.pdf$/);
      const bytes = readFileSync(new URL("../public" + r.href, import.meta.url));
      assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
      const sha = createHash("sha256").update(bytes).digest("hex");
      assert.equal(sha, r.sha256);
      assert.ok(!hashes.has(sha), r.id + " is unique");
      hashes.add(sha);
    }
  }
  assert.equal(hashes.size, 29);
});
