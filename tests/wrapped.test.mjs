import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { story, meta, mergeStory } from "../src/wrapped/2026/story.js";
import { overlayStrings } from "../src/wrapped/strings.js";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const publicText = JSON.stringify(story).toLowerCase();

test("public layer never mentions material that stays private", () => {
  // Generic terms only; the exact private lines are checked against the overlay below.
  for (const word of ["basement", "sister", "gina", "depress", "suicid", "rejection", "screamed", "subscription", "championship", "wife", "made it", ".mp4", ".vtt", "room"]) {
    // The newsletter title “Still in the basement. Still building.” is public; nothing else may mention it.
    if (word === "basement") {
      assert.equal(publicText.split("basement").length - 1, 1, "only the public newsletter title mentions the basement");
      continue;
    }
    assert.equal(publicText.includes(word), false, word);
  }
});

test("no line from the private overlay appears in the public layer (when the overlay exists locally)", async (t) => {
  const url = new URL("../src/wrapped/2026/private/draft.js", import.meta.url);
  let draft;
  try {
    draft = (await import(url.href)).default;
  } catch {
    return t.skip("no private overlay on this machine");
  }
  const media = new Proxy({}, { get: (_, k) => `__m__/${String(k)}` });
  const site = read("src/content/site.js");
  const pub = JSON.stringify(story);
  const leaks = overlayStrings(draft(media)).filter((s) => !s.startsWith("__m__") && !site.includes(s) && pub.includes(s));
  assert.deepEqual(leaks, []);
});

test("every private slot is empty in the public layer", () => {
  assert.equal(story.semester.line, null);
  assert.equal(story.omd.photo, null);
  assert.equal(story.omd.launched, null);
  assert.equal(story.graduation.photo, null);
  assert.equal(story.graduation.portrait, null);
  assert.equal(story.graduation.line, null);
  assert.equal(story.court.champion, null);
  assert.deepEqual(story.life.photos, []);
  assert.deepEqual(story.life.lines, []);
  assert.deepEqual(story.evolution.before, []);
  assert.equal(story.evolution.origin, null);
  assert.equal(story.milestones.appStore, null);
  assert.equal(story.creativity.growth, null);
  assert.equal(story.creativity.excerpt, null);
  assert.equal(story.finale.conquer, null);
  assert.equal(story.letter.letter, null);
});

test("public images are already-public site assets, each used once", () => {
  const srcs = [];
  const walk = (v) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      if (typeof v.src === "string") srcs.push(v.src);
      Object.values(v).forEach(walk);
    }
  };
  walk(story);
  for (const s of srcs) assert.match(s, /^\/projects\/[a-z-]+\.jpg$/, s);
  assert.equal(new Set(srcs).size, srcs.length, "no screenshot appears twice");
  for (const s of srcs) assert.ok(readdirSync(new URL("../public/projects/", import.meta.url)).includes(s.split("/").pop()), s);
});

test("One More Day uses the verified public number (95+)", () => {
  assert.equal(story.omd.stat.value, 95);
  assert.equal(story.omd.stat.suffix, "+");
  assert.doesNotMatch(publicText, /\b100 users\b/);
});

test("the page doesn't claim the rest of December happened", () => {
  assert.match(story.opening.asOf, /December 15, 2026/);
  assert.doesNotMatch(publicText, /december (1[6-9]|2\d|3[01])/);
});

test("poems and issues listed are real 2026 publications with dates", () => {
  for (const p of story.creativity.poems) assert.match(p.date, /2026$/, p.title);
  assert.equal(story.creativity.issues.length, 4);
});

test("mergeStory: overlay replaces per field, public layer stays untouched", () => {
  const merged = mergeStory(story, { graduation: { line: "x" }, letter: { letter: { paragraphs: ["a"] } } });
  assert.equal(merged.hasDrafts, true);
  assert.equal(merged.graduation.line, "x");
  assert.equal(merged.graduation.headline, story.graduation.headline);
  assert.equal(story.graduation.line, null, "base object not mutated");
  assert.equal(mergeStory(story, null).hasDrafts, false);
});

test("overlayStrings collects text and media, not structural keys", () => {
  const s = overlayStrings({ story: { a: { kind: "a-long-structural-kind", text: "A private sentence here.", src: "/x/photo.webp" } } });
  assert.ok(s.includes("A private sentence here."));
  assert.ok(s.includes("/x/photo.webp"));
  assert.ok(!s.includes("a-long-structural-kind"));
});

test("the page renders every scene in story order, and nothing after the letter", () => {
  const w = read("src/wrapped/Wrapped.jsx");
  const order = ["Opening", "Semester", "OneMoreDay", "Graduation", "Court", "Life", "Evolution", "Milestone", "Creativity", "Finale", "Letter"];
  const pos = order.map((n) => w.indexOf("<" + n + " "));
  assert.ok(pos.every((p) => p > 0), "every scene rendered");
  assert.deepEqual([...pos].sort((a, b) => a - b), pos, "in order");
  const afterLetter = w.slice(w.indexOf("<Letter ")).split("\n").slice(1, 4).join("\n");
  assert.match(afterLetter, /^\s*<\/main>/, "nothing follows the letter");
  assert.doesNotMatch(w, /credits|share/i, "no credits or share block");
});

test("each scene names a distinct technique", () => {
  const dir = new URL("../src/wrapped/scenes/", import.meta.url);
  const techniques = readdirSync(dir)
    .filter((f) => /^[A-Z].*\.jsx$/.test(f) && f !== "Img.jsx")
    .map((f) => (readFileSync(new URL(f, dir), "utf8").match(/technique: ([^\n.]+)/) || [])[1]);
  assert.equal(techniques.length, 11);
  assert.ok(techniques.every(Boolean));
  assert.equal(new Set(techniques).size, techniques.length);
});

test("homepage entry and Wrapped share one source of truth; no room video anywhere", () => {
  assert.match(read("src/portfolio/Home.jsx"), /from "\.\.\/wrapped\/2026\/story"/);
  assert.match(read("src/portfolio/SiteFooter.jsx"), /to="\/2026"/);
  assert.equal(meta.path, "/2026");
  for (const f of ["src/wrapped/Wrapped.jsx", "src/wrapped/2026/story.js", "src/wrapped/2026/Page.jsx"]) assert.doesNotMatch(read(f), /room\.mp4|room-poster/);
});

test("the private overlay is only loaded through the virtual module", () => {
  const page = read("src/wrapped/2026/Page.jsx");
  assert.match(page, /from "virtual:wrapped-private\/2026"/);
  assert.match(page, /mergeStory\(story, draft\?\.story\)/);
});
