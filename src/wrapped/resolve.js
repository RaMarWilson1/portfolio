// Year-in-review content model. Pure data in, pure data out — no React, no DOM —
// so it is reusable for any year and testable in Node.
//
// A year is { meta, chapters }. Each chapter is
//   { id, part, kicker, title, lede, blocks: Block[] }
// A block with `aside: true` is held beside the text on wide screens (the
// chapter becomes a two-column "split"); chapters without one read as a single
// centred column.
// and each block is one of the types in BLOCK_TYPES below. Blocks may carry an
// `id` (so a draft can target them) and an `order` (default: 10, 20, 30… in the
// order written).
//
// A draft overlay (the private, owner-review layer — see src/wrapped/README.md)
// has the same shape but every field is optional:
//   { meta?, chapters?: { [chapterId]: { title?, lede?, blocks?: Block[] } } }
// Draft blocks are appended to their chapter (or placed by `order`). A draft block
// whose `id` matches a public block replaces it, or with `merge: "prepend"` /
// `"append"` extends that block's `items`. Everything that came from a draft is
// marked `draft: true` so the review build can highlight it.

export const BLOCK_TYPES = ["p", "quote", "fact", "figure", "reveal", "archive", "gallery", "artifact", "links", "pullline", "letter", "video"];

const nonEmpty = (s) => typeof s === "string" && s.trim().length > 0;
const hasImage = (x) => x && nonEmpty(x.src) && typeof x.alt === "string";

/** True when a block has everything it needs to render. Incomplete blocks are dropped, never half-shown. */
export function isRenderable(b) {
  if (!b || !BLOCK_TYPES.includes(b.type) || b.hidden) return false;
  switch (b.type) {
    case "p":
    case "pullline":
      return nonEmpty(b.text);
    case "quote":
      return nonEmpty(b.text) && nonEmpty(b.cite);
    case "fact":
      return nonEmpty(b.value) && nonEmpty(b.label);
    case "figure":
    case "reveal":
      return hasImage(b);
    case "archive":
    case "gallery":
      return Array.isArray(b.items) && b.items.some(hasImage);
    case "artifact":
      return nonEmpty(b.title) && nonEmpty(b.text);
    case "links":
      return Array.isArray(b.items) && b.items.some((l) => nonEmpty(l?.label) && (nonEmpty(l?.to) || nonEmpty(l?.href)));
    case "letter":
      return Array.isArray(b.paragraphs) && b.paragraphs.some(nonEmpty);
    case "video":
      return nonEmpty(b.src) && nonEmpty(b.title);
    default:
      return false;
  }
}

function mergeBlock(base, d) {
  const mode = d.merge || "replace";
  if ((mode === "prepend" || mode === "append") && Array.isArray(base.items) && Array.isArray(d.items)) {
    const extra = d.items.map((it) => ({ ...it, draft: true }));
    return { ...base, items: mode === "prepend" ? [...extra, ...base.items] : [...base.items, ...extra] };
  }
  return { ...d, order: d.order ?? base.order, draft: true };
}

const cleanItems = (b) => (Array.isArray(b.items) && (b.type === "archive" || b.type === "gallery") ? { ...b, items: b.items.filter(hasImage) } : b);

/**
 * @param {{ meta: object, chapters: object[] }} base  public content (committed)
 * @param {object|null} draft  private overlay, or null in public builds
 * @returns {{ ...meta, chapters: object[], hasDrafts: boolean }}
 */
export function resolveYear(base, draft = null) {
  const overlay = draft && typeof draft === "object" ? draft : null;
  const chapters = base.chapters.map((ch) => {
    const d = overlay?.chapters?.[ch.id] || {};
    let blocks = (ch.blocks || []).map((b, i) => ({ order: (i + 1) * 10, ...b }));
    for (const db of d.blocks || []) {
      const at = db.id ? blocks.findIndex((b) => b.id === db.id) : -1;
      if (at > -1) blocks[at] = mergeBlock(blocks[at], db);
      else blocks.push({ order: 1000, ...db, draft: true });
    }
    blocks = blocks
      .map(cleanItems)
      .filter(isRenderable)
      .map((b, i) => ({ ...b, _i: i }))
      .sort((a, b) => a.order - b.order || a._i - b._i)
      .map(({ _i, ...b }) => b);
    const head = {};
    for (const k of ["kicker", "title", "lede"]) if (nonEmpty(d[k])) head[k] = d[k];
    return { ...ch, ...head, blocks, draftHead: Object.keys(head).length > 0 };
  });
  const meta = { ...base.meta, ...(overlay?.meta || {}) };
  meta.acts = resolveActs(base.meta.acts, overlay?.meta?.acts);
  meta.home = resolveActs({ home: { items: base.meta.home || [] } }, { home: { items: overlay?.meta?.home || [] } }).home.items;
  return { ...meta, chapters, hasDrafts: !!overlay };
}

// Acts: each opens on a spread of dated archive items. Draft items replace
// public ones with the same `id`, or join them; all are shown in date order
// (`when` = "YYYY-MM", undated items keep their written position at the end).
function resolveActs(base = {}, draft = {}) {
  const out = {};
  for (const key of new Set([...Object.keys(base || {}), ...Object.keys(draft || {})])) {
    const b = base?.[key] || {};
    const d = draft?.[key] || {};
    let items = (b.items || []).map((it, i) => ({ ...it, _i: i }));
    for (const it of d.items || []) {
      const at = it.id ? items.findIndex((x) => x.id === it.id) : -1;
      if (at > -1) items[at] = { ...it, draft: true, _i: items[at]._i };
      else items.push({ ...it, draft: true, _i: 1000 + items.length });
    }
    items = items
      .filter((it) => (it.kind === "text" ? nonEmpty(it.text) : hasImage(it)))
      .sort((x, y) => (x.when || "9999").localeCompare(y.when || "9999") || x._i - y._i)
      .map(({ _i, ...it }) => it);
    const epigraph = d.epigraph ? { ...d.epigraph, draft: true } : b.epigraph;
    out[key] = { ...b, ...d, items, epigraph };
  }
  return out;
}

/** Every human-readable string and media path in an overlay — used to prove none reach a public bundle. */
export function overlayStrings(draft) {
  const out = new Set();
  const walk = (v, key) => {
    if (typeof v === "string") {
      if (["type", "merge", "id", "variant", "tone", "kind", "lang"].includes(key)) return;
      if (v.trim().length >= 12 || /\.(webp|jpe?g|png|mp4)$/i.test(v)) out.add(v.trim());
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(draft);
  return [...out];
}
