// ============================================================
// 2026 — "Fail. Grow. Conquer."  PUBLIC LAYER
//
// The year, in order. Only material already public on ramarwilson.com
// (About, Work, No Clean Version, Between Commits) or in this repo, plus
// structural headings. Each field notes its source.
//
// Owner-reported moments, reflections, private photographs and the letter
// come from the private overlay (private/draft.js → `story`), which exists
// only in Ra’Mar’s local review build and resolves to null in every public
// build. null here means "private until approved": the scene renders its
// public version, or nothing. To publish an item, move it here (and its image
// into public/wrapped/2026/, metadata removed).
//
// Editorial rule: every line must be something that happened in 2026, a
// memory from 2026, context a 2026 moment needs, or a reflection Ra’Mar shared
// about the year. Dates are when the thing happened, never a file date.
// ============================================================
import { SITE } from "../../content/site.js";

const shot = (src, alt, extra = {}) => ({
  src,
  alt,
  width: 1000,
  height: 666,
  ...extra,
});
const BC = "https://betweencommits.beehiiv.com/p/";

export const meta = {
  year: 2026,
  path: "/2026",
  title: "Fail. Grow. Conquer.",
  words: ["Fail.", "Grow.", "Conquer."],
  kicker: "2026 · A year in review",
  theme: "0.001% better every day.", // public in issue #3
};

export const story = {
  opening: {
    year: ["20", "26"],
    words: meta.words,
    theme: meta.theme,
    byline: "Ra’Mar Wilson",
  },

  // January–May.
  semester: {
    date: "January – May 2026",
    title: "One last semester.",
    // Restates the public site (CS student, applying for engineering roles).
    sub: "Finishing my degree, applying for jobs and trying to figure out what came next.",
    lines: [], // private (reflection)
    entries: [
      // /api/posts: Between Commits issue 1, published April 24, 2026.
      {
        id: "bc1",
        date: "Apr 24",
        source: "Between Commits · Issue 01",
        title: "Why I Built Two Layers of Moderation",
        href: BC + "why-i-built-two-layers-of-moderation-and-why-one-was-never-going-to-be-enough",
      },
    ],
  },

  // Year-wide. Placed in spring: the merch store shipped in February 2026.
  omd: {
    name: "One More Day",
    // Members (accounts excluding staff), counted December 16, 2026. Community
    // size at the time of this review, not growth during 2026.
    stat: { value: 90, suffix: "+", label: "members." },
    lines: [], // private (merch reflection)
    photo: null, // private (merch photo)
    shot: shot(SITE.oneMoreDay.shot, "One More Day’s homepage"),
  },

  // Spring semester. Private as a whole until approved; renders nothing publicly.
  court: null,

  // May 13, 2026: SJU College of Arts and Sciences ceremony (sju.edu).
  graduation: {
    mask: ["Class", "of 2026"],
    // Site → About (“first-generation college graduate”).
    headline: "First-generation college graduate.",
    place: "Saint Joseph’s University · B.S. Computer Science",
    date: "May 13, 2026",
    photo: null, // private: graduation photographs
  },

  // May–August. The three Between Commits titles are the evidence, verbatim
  // from /api/posts, in the order they were published.
  next: {
    date: "May – August 2026",
    title: "So, what’s next?",
    lines: [], // private
    photo: null, // private (graduation portrait)
    issues: [
      {
        date: "May 29",
        title: "Degrees, deeds, and a rebuilt transmission.",
        href: BC + "degrees-deeds-and-a-rebuilt-transmission",
      },
      {
        date: "Jul 6",
        title: "Still in the basement. Still building.",
        href: BC + "still-in-the-basement-still-building",
      },
      {
        date: "Aug 7",
        title: "July was humbling. I’m still building.",
        href: BC + "july-was-humbling-i-m-still-building",
      },
    ],
  },

  // Beginning of 2026 through summer. The rename is public in repo history;
  // no rename date or reason is given on purpose.
  evolution: {
    from: "BookBetter",
    to: "Bontro",
    line: "It started as BookBetter. This year it became Bontro.",
    lines: [], // private
    before: [], // private (March 2026 BookBetter screens)
    after: { ...shot(SITE.bontro.shot, "Bontro’s homepage"), label: "Bontro" },
  },

  // Summer. Owner-reported; private until approved. Nothing renders publicly.
  milestones: { appStore: null },

  // Fall. /api/poems: “Smudge” is No Clean Version 001; its filmed reading is
  // dated September 30, 2026. “Realization” was published September 30, 2026.
  poetry: {
    series: "No Clean Version",
    title: "Smudge",
    date: "Sept 30, 2026",
    also: { title: "Realization", date: "Sept 2026" },
    lines: [], // private
    to: "/poetry",
  },

  // Year-wide. Only photographs confirmed as 2026 and approved. None yet.
  life: { title: null, photos: [] },

  // December. Private until approved; nothing renders publicly.
  launch: null,
  spotlight: null,

  finale: {
    words: meta.words,
    lines: [], // private
  },

  letter: {
    letter: null, // private: the closing letter
    closing: meta.theme,
    signoff: "— Ra’Mar",
  },
};

// Private overlay: shallow merge per section; values in the overlay replace.
// A section that is null in the base is taken whole from the overlay.
export function mergeStory(base, overlay) {
  if (!overlay) return { ...base, hasDrafts: false };
  const out = { hasDrafts: true };
  for (const k of new Set([...Object.keys(base), ...Object.keys(overlay)])) {
    const b = base[k];
    const o = overlay[k];
    out[k] = o === undefined ? b : b == null ? o : { ...b, ...o };
  }
  return out;
}

export default story;
