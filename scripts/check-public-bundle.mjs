// Proves a public build (npm run build:public, or any Vercel build) contains none
// of the private year-in-review drafts: no draft sentence, no private image (by
// name or by bytes), no path into a private/ folder.
//
//   npm run check:public
//
// Run it on a machine that has the private folder — that's the only place the
// check has something to look for. Without one it just confirms the build exists.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { overlayStrings } from "../src/wrapped/resolve.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const wrappedDir = join(root, "src/wrapped");

const fail = (msg) => {
  console.error("✗ " + msg);
  process.exitCode = 1;
};

if (!existsSync(join(dist, "index.html"))) {
  console.error("No dist/ build. Run `npm run build:public` first.");
  process.exit(1);
}

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const files = walk(dist);
const textFiles = files.filter((f) => /\.(html|js|css|json|xml|txt|map)$/.test(f));
const corpus = textFiles.map((f) => [f, readFileSync(f, "utf8")]);
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const distHashes = new Map(files.map((f) => [sha(readFileSync(f)), f]));

for (const [f, text] of corpus) {
  if (/src\/wrapped\/\d{4}\/private/.test(text)) fail(`${relative(root, f)} references a private/ path`);
}

let checkedYears = 0;
for (const year of readdirSync(wrappedDir).filter((d) => /^\d{4}$/.test(d))) {
  const priv = join(wrappedDir, year, "private");
  if (!existsSync(priv)) continue;
  checkedYears++;
  // Strings that are already public (site config, public content, renderer) are not leaks.
  const publicText = ["src/content/site.js", `src/wrapped/${year}/content.js`, "src/wrapped/Wrapped.jsx"].map((p) => readFileSync(join(root, p), "utf8")).join("\n");

  // 1. Draft text.
  const { default: draft } = await import(pathToFileURL(join(priv, "draft.js")).href);
  const media = new Proxy({}, { get: (_, k) => `__private_media__/${String(k)}.webp` });
  const strings = overlayStrings(draft(media)).filter((s) => !s.startsWith("__private_media__") && !publicText.includes(s));
  for (const s of strings) {
    for (const [f, text] of corpus) if (text.includes(s)) fail(`${relative(root, f)} contains private draft text: “${s.slice(0, 60)}…”`);
  }

  // 2. Private images, by file name and by content.
  const mediaDir = join(priv, "media");
  const images = existsSync(mediaDir) ? readdirSync(mediaDir).filter((f) => !f.startsWith(".")) : [];
  for (const img of images) {
    const base = img.replace(/\.[^.]+$/, "");
    const named = new RegExp(`${base.replace(/[-]/g, "\\-")}(-[A-Za-z0-9_-]{6,})?\\.(webp|jpe?g|png)`);
    for (const f of files) if (named.test(relative(dist, f))) fail(`dist has a private image file: ${relative(root, f)}`);
    for (const [f, text] of corpus) if (named.test(text)) fail(`${relative(root, f)} references private image ${img}`);
    const hit = distHashes.get(sha(readFileSync(join(mediaDir, img))));
    if (hit) fail(`${relative(root, hit)} is byte-identical to private ${img}`);
  }
  console.log(`2026-style check for ${year}: ${strings.length} draft strings, ${images.length} private images — scanned ${files.length} files.`);
}

if (!checkedYears) console.log("No private folders on this machine; nothing private to look for. Build exists.");
if (process.exitCode) console.error("Public bundle check FAILED.");
else console.log("✓ Public bundle contains no private year-in-review material.");
