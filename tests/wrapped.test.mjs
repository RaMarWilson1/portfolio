import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolveYear, isRenderable, overlayStrings, BLOCK_TYPES } from "../src/wrapped/resolve.js";
import content, { meta, chapters } from "../src/wrapped/2026/content.js";
import { shareOrCopy, shareMessage } from "../src/wrapped/share.js";

test("public 2026 content: every block renders, nothing is marked draft", () => {
  const year = resolveYear(content, null);
  assert.equal(year.hasDrafts, false);
  assert.equal(year.chapters.length, chapters.length);
  chapters.forEach((ch, i) => {
    assert.equal(year.chapters[i].blocks.length, ch.blocks.length, `${ch.id}: no block silently dropped`);
    for (const b of ch.blocks) {
      assert.ok(BLOCK_TYPES.includes(b.type), b.type);
      assert.equal("draft" in b || "note" in b, false, `${ch.id}: public blocks carry no draft/note fields`);
    }
  });
});

test("chapter ids are unique, URL-safe and don't collide with page landmarks", () => {
  const ids = chapters.map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(!["main", "top", "work", "about", "contact"].includes(id));
  }
  assert.ok(chapters.every((c) => ["fail", "grow", "conquer"].includes(c.part)));
});

test("the page doesn't claim the rest of December happened", () => {
  assert.match(meta.asOf, /December 15, 2026/);
  const text = JSON.stringify(content);
  assert.doesNotMatch(text, /December (1[6-9]|2\d|3[01])/);
});

test("public content never mentions material the brief keeps private", () => {
  const text = JSON.stringify(content).toLowerCase();
  for (const word of ["basement", "sister", "gina", "depress", "suicid", "rejection", "screamed", "subscription", "championship", "wife", "made it"]) {
    assert.equal(text.includes(word), false, word);
  }
});

test("draft overlay: appends, replaces by id, prepends into archives, drops incomplete blocks", () => {
  const base = {
    meta: { title: "T" },
    chapters: [{ id: "a", title: "A", blocks: [{ id: "n", type: "fact", value: "1", label: "x" }, { id: "arc", type: "archive", items: [{ src: "/b.jpg", alt: "b" }] }] }],
  };
  const draft = {
    meta: { themeQuote: "Q" },
    chapters: {
      a: {
        lede: "new lede",
        blocks: [
          { id: "n", type: "fact", value: "2", label: "y" },
          { id: "arc", type: "archive", merge: "prepend", items: [{ src: "/a.jpg", alt: "a" }, { src: "", alt: "missing" }] },
          { type: "p", text: "hello", order: 5 },
          { type: "figure", src: undefined, alt: "no image" },
        ],
      },
    },
  };
  const y = resolveYear(base, draft);
  const [ch] = y.chapters;
  assert.equal(y.hasDrafts, true);
  assert.equal(y.themeQuote, "Q");
  assert.equal(ch.lede, "new lede");
  assert.deepEqual(ch.blocks.map((b) => b.type), ["p", "fact", "archive"]);
  assert.equal(ch.blocks[1].value, "2");
  assert.equal(ch.blocks[1].draft, true);
  assert.deepEqual(ch.blocks[2].items.map((i) => i.src), ["/a.jpg", "/b.jpg"]);
  assert.equal(ch.blocks[2].items[0].draft, true);
  assert.equal(ch.blocks[2].items[1].draft, undefined);
});

test("isRenderable requires the essentials per type", () => {
  assert.equal(isRenderable({ type: "quote", text: "x" }), false, "quote needs a cite");
  assert.equal(isRenderable({ type: "figure", src: "/x.jpg" }), false, "figure needs alt");
  assert.equal(isRenderable({ type: "letter", paragraphs: [""] }), false);
  assert.equal(isRenderable({ type: "p", text: "ok", hidden: true }), false);
  assert.equal(isRenderable({ type: "nope", text: "x" }), false);
});

test("overlayStrings collects text and media, not structural keys", () => {
  const s = overlayStrings({ chapters: { a: { blocks: [{ type: "paragraph-long-type", text: "A private sentence here.", src: "/x/photo.webp" }] } } });
  assert.ok(s.includes("A private sentence here."));
  assert.ok(s.includes("/x/photo.webp"));
  assert.ok(!s.includes("paragraph-long-type"));
});

test("homepage feature and Wrapped share one source of truth", () => {
  const home = readFileSync(new URL("../src/portfolio/Home.jsx", import.meta.url), "utf8");
  assert.match(home, /from "\.\.\/wrapped\/2026\/content"/);
  assert.match(readFileSync(new URL("../src/portfolio/SiteFooter.jsx", import.meta.url), "utf8"), /to="\/2026"/);
});

test("share: native sheet, cancel, clipboard fallback, total failure", async () => {
  const data = { url: "https://example.test/2026", title: "t", text: "x" };
  assert.equal(await shareOrCopy(data, { share: async () => {} }), "shared");
  assert.equal(await shareOrCopy(data, { share: async () => { throw Object.assign(new Error(), { name: "AbortError" }); } }), "cancelled");
  let copied = "";
  const clip = { clipboard: { writeText: async (v) => { copied = v; } } };
  assert.equal(await shareOrCopy(data, { share: async () => { throw Object.assign(new Error(), { name: "NotAllowedError" }); }, ...clip }), "copied");
  assert.equal(copied, data.url);
  assert.equal(await shareOrCopy(data, { canShare: () => false, share: async () => {}, ...clip }), "copied");
  assert.equal(await shareOrCopy(data, {}), "failed");
  assert.match(shareMessage("failed", data.url), /example\.test\/2026/);
  assert.equal(shareMessage("cancelled", data.url), "");
});

test("acts are established by dated archive material, not the homepage locations", () => {
  const text = JSON.stringify(meta);
  assert.doesNotMatch(text, /journey\//, "no homepage journey plates in Wrapped");
  assert.doesNotMatch(text, /Philadelphia skyline|Wikimedia|Music/);
  for (const [k, act] of Object.entries(meta.acts)) {
    assert.ok(act.items.length > 0, `${k} has archive items`);
    for (const it of act.items) {
      assert.ok(it.date && /2026/.test(it.date), `${k}/${it.id} carries a 2026 date`);
      if (it.kind !== "text") assert.ok(it.src && it.alt, `${k}/${it.id} image has src + alt`);
    }
  }
  assert.ok(meta.home.length >= 3 && meta.home.every((it) => /2026/.test(it.date)), "homepage frames are dated 2026 items");
});

test("archive items appear in date order and drafts replace by id", () => {
  const y = resolveYear(content, { meta: { acts: { grow: { items: [{ id: "class", kind: "photo", when: "2026-05", date: "May 2026", label: "g", src: "/g.webp", alt: "g" }, { kind: "text", when: "2026-01", date: "Jan 2026", label: "x", text: "early" }] } } } });
  const items = y.acts.grow.items;
  assert.equal(items[0].text, "early");
  assert.equal(items.find((i) => i.id === "class").kind, "photo");
  assert.ok(items.find((i) => i.id === "class").draft);
  const whens = items.filter((i) => i.when).map((i) => i.when);
  assert.deepEqual(whens, [...whens].sort());
});

test("chapters run in chronological order and Conquer is still building", () => {
  assert.deepEqual(chapters.map((c) => c.id), ["fail", "class-of-2026", "starting-over", "one-more-day", "remember-to-live", "realization", "still-building", "dear-future-me"]);
  assert.equal(chapters.find((c) => c.id === "still-building").part, "conquer");
  assert.equal(chapters.find((c) => c.id === "realization").part, "grow");
});

test("video blocks need a source and a title; public content has none", () => {
  assert.equal(isRenderable({ type: "video", src: "/v.mp4" }), false);
  assert.equal(isRenderable({ type: "video", src: "/v.mp4", title: "t" }), true);
  assert.equal(JSON.stringify(content).includes(".mp4"), false);
});

test("at most one sticky aside is honoured per chapter in public content", () => {
  for (const ch of chapters) assert.ok(ch.blocks.filter((b) => b.aside).length <= 1, ch.id);
});

test("no photograph or screenshot appears twice in the public experience", () => {
  const y = resolveYear(content, null);
  const seen = new Map();
  const add = (src, where) => src && seen.set(src, [...(seen.get(src) || []), where]);
  for (const [k, a] of Object.entries(y.acts)) a.items.forEach((i) => add(i.src, "act:" + k));
  for (const ch of y.chapters) for (const b of ch.blocks) { add(b.src, ch.id); add(b.image?.src, ch.id); (b.items || []).forEach((i) => add(i.src, ch.id)); }
  const dups = [...seen].filter(([, w]) => w.length > 1);
  assert.deepEqual(dups, []);
});

test("v2 story public layer: no private material, no video, no invented numbers", async () => {
  const { story } = await import("../src/wrapped/2026/story.js");
  const text = JSON.stringify(story).toLowerCase();
  for (const word of ["basement", "sister", "gina", "depress", "suicid", "rejection", "screamed", "subscription", "championship", "wife", ".mp4", ".vtt", "room"]) {
    assert.equal(text.includes(word), false, word);
  }
  assert.equal(story.graduation.photo, null, "graduation photo only comes from the private overlay");
  assert.equal(story.milestones.appStore, null, "App Store milestone only comes from the private overlay");
  for (const f of story.milestones.facts) assert.ok(f.source, `${f.label} cites its source`);
});

test("the prototype is only reachable when the private overlay exists", () => {
  const page = readFileSync(new URL("../src/wrapped/2026/Page.jsx", import.meta.url), "utf8");
  assert.match(page, /const proto = !!draft &&/);
});
