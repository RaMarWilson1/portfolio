// Every human-readable string (and media path) in a private overlay, so the
// leak check can prove none of them reached a public build. Structural keys
// (ids, kinds, scene names) are skipped; so are very short strings, which are
// too generic to be evidence of a leak.
const STRUCTURAL = ["type", "merge", "id", "variant", "tone", "kind", "lang", "scene", "file"];

export function overlayStrings(draft) {
  const out = new Set();
  const walk = (v, key) => {
    if (typeof v === "string") {
      if (STRUCTURAL.includes(key)) return;
      if (v.trim().length >= 12 || /\.(webp|jpe?g|png|mp4|vtt)$/i.test(v)) out.add(v.trim());
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(draft);
  return [...out];
}
