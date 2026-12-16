import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import process from "node:process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { ROUTES, headTags } from "./src/content/seo.js";

// Bakes route-specific <head> tags into the HTML so link previews and crawlers
// that don't run JavaScript still see the right title/description/image.
// "/" goes into index.html; other routes get their own file (e.g. dist/poetry.html),
// which vercel.json rewrites to. Client-side navigation is handled by RouteMeta.
const SEO_BLOCK = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;
const block = (path) => `<!--seo:start-->\n    ${headTags(path)}\n    <!--seo:end-->`;

function seoPages() {
  let outDir = "dist";
  return {
    name: "seo-pages",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      return html.replace(SEO_BLOCK, block("/"));
    },
    closeBundle() {
      const index = readFileSync(resolve(outDir, "index.html"), "utf8");
      for (const path of Object.keys(ROUTES)) {
        if (path === "/") continue;
        writeFileSync(resolve(outDir, `${path.slice(1)}.html`), index.replace(SEO_BLOCK, block(path)));
      }
    },
  };
}

// Year-in-review drafts (src/wrapped/<year>/private/, gitignored) are for the
// owner's local review only. `virtual:wrapped-private/<year>` resolves to that
// folder when it exists locally, and to `export default null` otherwise —
// always on Vercel (VERCEL is set in every Vercel build, previews included) and
// whenever WRAPPED_DRAFTS=off. When it's null, no private file is in the module
// graph at all, so no draft text or image can reach a public bundle.
export const wrappedDraftsEnabled = (env = process.env) => !env.VERCEL && env.WRAPPED_DRAFTS !== "off";

function wrappedPrivate() {
  const PREFIX = "virtual:wrapped-private/";
  let root = process.cwd();
  return {
    name: "wrapped-private",
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      if (!id.startsWith(PREFIX)) return null;
      const year = id.slice(PREFIX.length);
      if (!/^\d{4}$/.test(year)) return null;
      const entry = resolve(root, "src/wrapped", year, "private/index.js");
      return wrappedDraftsEnabled() && existsSync(entry) ? entry : "\0" + id;
    },
    load(id) {
      return id.startsWith("\0" + PREFIX) ? "export default null;" : null;
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), seoPages(), wrappedPrivate()],
  base: "/",
});
