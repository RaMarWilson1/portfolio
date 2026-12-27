# ramarwilson.com

Ra’Mar Wilson’s portfolio: the Mays Landing → Philadelphia → NYC journey, Build. Write. Shoot., Bontro and One More Day, No Clean Version (poetry), Between Commits (newsletter), photography, and the 2026 year in review at `/2026`.

React 19 · Vite 6 · Tailwind 4 · Framer Motion · Vercel (static site + serverless functions in `api/`) · Vercel Blob for content.

## Run it

```sh
npm install
npm run dev            # http://localhost:5173 — /api/* is not served by Vite
npm test               # Node’s built-in test runner, no extra dependencies
npm run lint
npm run build          # local build (includes private review drafts if present)
npm run check:public   # public build + proof no private draft material is in it
```

The API functions run on Vercel. To exercise them locally use `vercel dev`, or point the front end at a deployment with `VITE_API_URL`. Without the API every page falls back to the content in `src/content/site.js`.

## Environment variables

Names only — values live in Vercel (and `.env.local` for scripts, which is gitignored).

| Name | Used by | Purpose |
|---|---|---|
| `ADMIN_UPLOAD_SECRET` | `api/` | Studio password; also derives the session signing key |
| `STUDIO_SESSION_SECRET` | `api/` | Optional separate session signing key (rotating it signs everyone out) |
| `BLOB_READ_WRITE_TOKEN` | `api/`, `scripts/upload.js` | Vercel Blob access for photos, poems, experience |
| `BEEHIIV_API_KEY`, `BEEHIIV_PUB_ID` | `api/posts.js` | Between Commits issues |
| `VITE_PUBLIC_POSTHOG_KEY`, `VITE_PUBLIC_POSTHOG_HOST` | `src/lib/analytics.js` | Optional anonymous analytics; off when unset, in Studio, and for Do Not Track / GPC visitors |
| `VITE_API_URL` | front end | Optional API origin for local development |
| `WRAPPED_DRAFTS=off` | `vite.config.js` | Build without private year-in-review drafts (Vercel builds always exclude them) |
| `STUDIO_ON_PREVIEW=1` | `api/` | Allow Studio on preview deployments (off by default — previews share production Blob and password) |

## Where things live

- `src/content/site.js` — links, metrics, experience seed, project copy, newsletter fallback issues.
- `src/content/seo.js` — every public route’s title/description/social image. `vite.config.js` bakes these into `dist/<route>.html` at build time; `RouteMeta` keeps them in sync on client-side navigation.
- `src/portfolio/` — homepage, nav, footer, routing helpers, Studio.
- `src/components/` — `/newsletter`, `/photography`, `/poetry`. (Other files in this folder are from the previous design and aren’t imported.)
- `src/wrapped/` — the year in review. See [`src/wrapped/README.md`](src/wrapped/README.md).
- `api/` — serverless functions. Files starting with `_` are shared helpers, not endpoints.

## Studio (`/studio`)

A private page for adding résumés, photos, poems, No Clean Version settings, and experience entries straight to Blob — no code change or deploy. It’s not linked anywhere and is `noindex`.

- Sign-in is checked server-side and kept in an HttpOnly, `SameSite=Strict` signed cookie (12 hours). Every write checks method, same-origin, session, and `application/json`, and only touches `photography/`, `poetry/`, `experience/` or the fixed résumé-specific Blob paths.
- Photos: up to 25 MB, never overwrite an existing file. Location and camera metadata are removed in the browser before upload; HEIC is converted to JPEG where the browser can decode it (Safari). If a batch fails part-way, the files already uploaded are removed from the selection so a retry doesn’t collide.
- Résumés: select a PDF (up to 2.5 MB and 20 pages), role, title, version month and placement, then confirm that its contents are public-ready. Studio validates and publishes it to the public Blob store under a content hash. Featured/current selection is recorded as immutable events; earlier versions remain in the archive. The legacy `/RaMarWilson-Resume.pdf` URL and `/resume/latest` always resolve to the currently featured PDF. Duplicate bytes are rejected; use Set featured for an existing version. The public catalogue has a static fallback.
- Experience entries in `site.js` are the seed; a Studio entry with the same organization + role overrides one. Seed entries aren’t listed in Studio.
- Studio refuses to run on preview deployments unless `STUDIO_ON_PREVIEW=1`: Vercel gives previews the same Blob token and password as production, so any branch’s code could otherwise write to the live site’s content.
- Rate limits in the code are **per serverless instance** (best effort). The real ceiling is a Vercel Firewall rule, live since 2026-12-16: `POST /api/studio-login` is limited to 10 requests per IP per 10 minutes, answering 429 (which the login screen already explains). A normal sign-in is one request, and the app locks an IP after 5 wrong passwords first, so the rule only matters for distributed guessing.
- `ADMIN_UPLOAD_SECRET` is scoped to Production only, so Studio can’t sign in on previews. `BLOB_READ_WRITE_TOKEN` is still on Preview today. Vercel Blob has no read-only token (the static token and the OIDC connection can both write), so the safest setup is for previews to hold no Blob credential at all: when a preview has no token, `api/photos`, `api/poems` and `api/experience` read the same public JSON from production server-side (`api/_preview-read.js`; only allowlisted query keys are forwarded, no cookies or headers). That code is inert until the token is removed from the Preview environment.

## Adding a page

1. Add the route to `ROUTES` in `src/content/seo.js` (and a social image in `public/og/`).
2. Add `{ "source": "/your-page", "destination": "/your-page.html" }` to `vercel.json` **before** the `/:path*` catch-all.
3. Add it to `public/sitemap.xml`. `npm test` checks all three stay consistent.

## Deploying

Hosted on Vercel (`vercel.json` holds rewrites, headers, the CSP and `trailingSlash: false`, which 308-redirects `/page/` to `/page`). Deployment protection covers previews and `*.vercel.app` production URLs (Vercel login required); only the custom domain is public. If the Vercel project is connected to this repository, pushed branches produce preview deployments — those URLs are public, so anything pushed is effectively published. Run `npm run lint && npm test && npm run check:public` before pushing. (`npm run deploy` is a leftover GitHub Pages script and doesn’t apply to the Vercel setup.)
