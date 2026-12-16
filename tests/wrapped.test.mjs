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
  for (const word of ["basement", "sister", "gina", "depress", "suicid", "rejection", "screamed", "subscription", "championship", "wife"]) {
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

test("every act plate exists in AVIF, WebP and JPEG", async () => {
  const { existsSync } = await import("node:fs");
  for (const [k, part] of Object.entries(meta.parts)) {
    for (const ext of ["avif", "webp", "jpg"]) assert.ok(existsSync(new URL(`../public${part.plate}.${ext}`, import.meta.url)), `${k} ${ext}`);
    assert.ok(part.place && part.label, k);
  }
  assert.ok(meta.credits.some((c) => /Wikimedia/.test(c.names.join(" "))), "plates are attributed");
});

test("video blocks need a source and a title; public content has none", () => {
  assert.equal(isRenderable({ type: "video", src: "/v.mp4" }), false);
  assert.equal(isRenderable({ type: "video", src: "/v.mp4", title: "t" }), true);
  assert.equal(JSON.stringify(content).includes(".mp4"), false);
});

test("at most one sticky aside is honoured per chapter in public content", () => {
  for (const ch of chapters) assert.ok(ch.blocks.filter((b) => b.aside).length <= 1, ch.id);
});
