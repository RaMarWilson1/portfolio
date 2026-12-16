# Year in review (`/2026`)

The year in the order it happened, in fourteen scroll-driven scenes (nine render in the public build; five are private until approved). Native scroll drives everything: every movement is scrubbed by scroll position and reverses when you scroll back; nothing plays on its own and scrolling is never captured. Pins are short and only where a scene needs a held frame.

```
src/wrapped/
  Wrapped.jsx        the page: header, progress, colour field, the scenes in order
  wrapped.css        styles (uses the portfolio’s --pf-* tokens), mobile first
  strings.js         collects private strings for the leak check
  scenes/
    core.js          useField (the colour field), useNarrow, draftCls
    Img.jsx
    Opening.jsx … Letter.jsx   one file per scene; each header names its technique
  2026/
    story.js         PUBLIC layer — committed, deployable, each field sourced
    Page.jsx         merges story.js with the private overlay
    private/         PRIVATE layer — gitignored, never deployed
      draft.js       { story: overlay, home, review: [...] } — unapproved photos, lines, letter
      media/         unapproved photos, metadata already stripped
      index.js       loads media/ and returns draft(media)
```

## The scenes

| #   | Scene (anchor)                                           | When                | Field        | Technique                                                                               |
| --- | -------------------------------------------------------- | ------------------- | ------------ | --------------------------------------------------------------------------------------- |
| 1   | Opening `#the-year`                                      | 2026                | navy         | the frame opens: “20” and “26” part and stay as bookends; the words grow out of the gap |
| 2   | One last semester `#last-semester`                       | January – May       | paper        | archive register: dated ledger entries print in                                         |
| 3   | One More Day `#one-more-day`                             | year-wide           | navy → dawn  | the sky changes: a sticky night-to-dawn gradient behind normal-flow content             |
| 4   | Spring interlude (private)                               | spring              | court navy   | counter-running bands of type around a photograph                                       |
| 5   | Class of 2026 `#class-of-2026`                           | May 13              | navy         | the words become a window onto the photograph (the benchmark)                           |
| 6   | So, what’s next? `#whats-next`                           | May – August        | paper        | a reading light moves down the three summer newsletter titles                           |
| 7   | BookBetter → Bontro `#bookbetter-to-bontro`              | early 2026 → summer | navy         | strike-through, then Bontro wipes across the March screens                              |
| 8   | App Store `#six-times` (private)                         | summer              | coral → gold | the counter, then the field flips                                                       |
| 9   | No Clean Version `#no-clean-version`                     | September 30        | paper        | a focus pull: “Smudge” sharpens as you reach it                                         |
| 10  | Everything in between `#everything-in-between` (private) | year-wide           | court navy   | the spread assembles itself from scattered prints                                       |
| 11  | December (private)                                       | December            | paper        | the calendar rolls through the months and stops on the last                             |
| 12  | Spotlight (private)                                      | December            | navy         | the light comes up on one number                                                        |
| 13  | Still becoming `#fail-grow-conquer`                      |                     | navy         | one unbroken line through the three words, running off the edge                         |
| 14  | The letter `#dear-future-me`                             | December            | paper        | the ink fills in as you read; nothing follows the signature                             |

**Editorial rule.** Every line is something that happened in 2026, a memory from 2026, context a 2026 moment needs, or a reflection Ra’Mar shared about the year. Dates are when the thing happened (not when a photo was taken, a post published or a file saved). When a day can’t be verified, the page shows the month or the season, or no date. Tests hold the public layer to this: no earlier-year projects, nothing after the letter, no December day without a record.

**Colour field.** One fixed backdrop behind the page; its colour is a continuous function of scroll. Each scene declares `data-scene` (and optionally `data-scene-end`); across every boundary the field blends over most of a screen. `data-blend="in"` moves the whole hand-over inside a scene’s own (empty) opening, so the scene before keeps a clean field. Colour isn’t motion, so the blend also runs with reduced motion. In print, each scene paints its own colour.

**Reduced motion** (live; changing the setting mid-visit works): every scene renders its finished composition, with no pins and every line of text at full strength.

**Narrow screens** (≤760px) get their own compositions where the desktop one would not read: the year parts vertically, the finale line runs down the left edge, product screens keep their own shape.

## Two layers, on purpose

`story.js` contains only what is already public on ramarwilson.com, plus structural headings, with the source of each field noted. A `null` (or empty list) there means “private until approved”; the scene renders its public version instead, or nothing at all. Everything personal — the photographs, owner-reported milestones, personal lines, the closing letter — lives in `private/draft.js` until approved.

`Page.jsx` imports `virtual:wrapped-private/2026`. `vite.config.js` resolves that to `private/index.js` only when the folder exists locally **and** the build isn’t on Vercel **and** `WRAPPED_DRAFTS` isn’t `off`. Otherwise it is `export default null`, so no private file is ever part of a public build’s module graph. `.gitignore` and `.vercelignore` keep the folder out of git and CLI uploads as well.

`npm run check:public` builds without drafts, then scans `dist/` for every private string and every private image (by name and by bytes). It fails loudly if anything private got through.

In a local build with drafts, a small banner says it is a private review build, and every unapproved item has a dashed outline. `draft.js` also exports `review`: one list of every proposed photo, line and detail with its placement, which generates the owner’s approval sheet (locally; never committed).

## Approving something

1. Move the value from `private/draft.js` → `story` into the same field in `story.js`, and remove it from `review`.
2. For a photo: copy it from `private/media/` to `public/wrapped/2026/` (metadata already stripped) and use that path as `src`.
3. `npm test && npm run check:public`.

Excluded entirely: the room video, the passage about depression, and (until its audio, rights and captions are reviewed) the One More Day video.

Analytics (existing PostHog client, so Do Not Track / GPC are honoured): `wrapped_opened` (route), `wrapped_completed` (the signature came into view), `wrapped_feature_clicked` (homepage entry). No content goes into events. `VITE_PUBLIC_POSTHOG_KEY` isn’t set in the Vercel project, so analytics are currently off everywhere.
