# Year in review (`/2026`, and future years)

`Wrapped.jsx` renders any year; a year is just data. Content and presentation are separate so next year is a new folder, not a new page.

```
src/wrapped/
  resolve.js        content model + merge of public content and private drafts (pure, tested)
  Wrapped.jsx       renderer: cover, parts, chapters, closing; scroll-linked depth via Framer Motion
  wrapped.css       styles (uses the portfolio’s --pf-* tokens)
  share.js          native share sheet, falling back to copying the link
  2026/
    content.js      PUBLIC layer — committed, deployable
    Page.jsx        joins content.js with the private overlay
    private/        PRIVATE layer — gitignored, never deployed
      draft.js      owner-review drafts (same shape as content.js, every field optional)
      media/        unapproved photos, metadata already stripped
      index.js      loads media/ and returns draft(media)
```

## Two layers, on purpose

`content.js` contains only what is already public on ramarwilson.com, with the source of each line noted. Everything personal — stories, owner-reported numbers, photos, the closing letter — lives in `private/` until it is approved.

`Page.jsx` imports `virtual:wrapped-private/2026`. `vite.config.js` resolves that to `private/index.js` only when the folder exists locally **and** the build isn’t on Vercel **and** `WRAPPED_DRAFTS` isn’t `off`. Otherwise it is `export default null`, so no private file is ever part of a public build’s module graph. `.gitignore` and `.vercelignore` keep the folder out of git and CLI uploads as well.

`npm run check:public` builds without drafts, then scans `dist/` for every draft sentence and every private image (by name and by bytes). It fails loudly if anything private got through.

In a local build with drafts, the page shows a “Private review build” banner and marks each draft block “Draft · needs your approval” with a note on its source.

## Approving something

1. Move the block from `private/draft.js` into `content.js` (drop its `note`; `draft` is added automatically and must not be copied).
2. For a photo: copy it from `private/media/` to `public/wrapped/<year>/`, and use that path as `src`.
3. `npm test && npm run check:public`.

## Block types

`p`, `quote` (needs `cite`), `fact` (`value` + `label`), `figure` (`src` + `alt`, optional `caption`; `object: true` tilts it as a thing rather than pushing in as a photo; `size: "small"`), `video` (see Films), `reveal` (full-screen photo that opens as you scroll), `archive` (dated frames in order), `gallery`, `artifact` (linked card), `links` (`to` for internal, `href` for external), `pullline`, `letter`. Any block can carry `aside: true` (the first one per chapter is held beside the text). A block missing what it needs is dropped rather than half-rendered. A draft block with the same `id` as a public block replaces it; `merge: "prepend"`/`"append"` extends an archive or gallery instead.

## Films

A `video` block (`src`, `title`, `poster`, `width`, `height`, optional `captions`, `captionsDone`, `muted`, `loop`, `duration`) is screened on request: a poster and one play button, then native controls. It never autoplays and never preloads. Captions render only once `captionsDone: true` — a speaking film must not go public without them. Prepare a film with AVFoundation (no ffmpeg needed): H.264 at roughly 1.5 Mbps, no metadata, moov atom first; remove the audio track entirely when it isn’t cleared.

## Motion and accessibility

Fail. Grow. Conquer. is one continuous idea, so each act opens on the whole phrase with its own word lit, above a spread of that stretch of the year’s archive — photographs and screenshots as prints, newsletter issues and poems as index cards, each stamped with its real date (“2026” when the month isn’t known) and arriving in date order. Acts are defined in `meta.acts`; the homepage feature uses `meta.home`. The homepage’s Mays Landing → Philadelphia → New York journey is deliberately not reused here. Chapters with an `aside` block are split — text on the left, the aside held beside it on wide screens, placed right after the first paragraph on phones; others read as a centred column. Photographs push in slowly inside a fixed frame; screens and objects tilt in perspective. Nothing moves on its own and scrolling is never captured. Depth is CSS perspective with transforms driven by scroll position. With `prefers-reduced-motion` (live — changing the setting mid-visit works), every effect renders as a still layout: the reveal becomes a normal figure and the section shrinks to its content. Chapters are `<section>`s with headings, there is a skip link, a Chapters dialog (focus-trapped, Escape closes), and a “Next” link at the end of each chapter. In-page links move focus to their target.

Analytics (existing PostHog client, so Do Not Track / GPC are honoured): `wrapped_opened`, `wrapped_completed`, `wrapped_share_clicked` (`result`, `location`), `wrapped_feature_clicked`, `wrapped_video_played` (`muted`). No content goes into events. Note: `VITE_PUBLIC_POSTHOG_KEY` isn’t set in the Vercel project, so analytics are currently off everywhere.
