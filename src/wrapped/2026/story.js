// ============================================================
// 2026 Wrapped — v2 story (PUBLIC LAYER, prototype)
//
// Only material already public on ramarwilson.com or in this repo. Private
// photographs, owner-reported milestones and personal lines are added by the
// private overlay (private/draft.js → `story`) in the owner's local build only.
// Sources noted per field. No invented dates or statistics.
// ============================================================
import { SITE } from "../../content/site.js";

const shot = (src, alt, extra = {}) => ({ src, alt, width: 1000, height: 666, ...extra });

export const story = {
  opening: {
    year: ["20", "26"],
    words: ["Fail.", "Grow.", "Conquer."],
    theme: "0.001% better every day.", // public in issue #3
    byline: "Ra’Mar Wilson",
    asOf: "Written December 15, 2026",
  },

  beginning: {
    // Site → About / Contact, restated.
    title: "The last semester.",
    sub: "Finishing a Computer Science degree, building on the side, applying for engineering roles.",
    items: [
      // Site → homepage “Currently”, verbatim.
      { kind: "text", date: "2026", label: "Currently, on my homepage", text: "Looking for the right engineering team in NYC / Northern NJ" },
      // /api/poems: No Clean Version 001, Apr 2026.
      { kind: "text", date: "Apr 2026", label: "No Clean Version · 001", text: "“Smudge”" },
      // /api/posts: Between Commits 01, April 24, 2026.
      { kind: "text", date: "Apr 24, 2026", label: "Between Commits · 01", text: "Why I Built Two Layers of Moderation" },
      // Site → Tools; screenshot archived Aug 2026.
      { kind: "shot", ...shot("/projects/internship-tracker.jpg", "Internship Tracker, a dashboard of job applications"), date: "2026", label: "Internship Tracker" },
    ],
  },

  graduation: {
    mask: ["Class", "of 2026"],
    // Site → About (“first-generation college graduate”).
    headline: "First-generation college graduate.",
    place: "Saint Joseph’s University · Computer Science",
    photo: null, // private overlay supplies the photograph
    portrait: null,
    line: null,
  },

  evolution: {
    from: "BookBetter",
    to: "Bontro",
    // Rename is public (repo history, July 2026). No reason or date given.
    line: "It started as BookBetter. This year it became Bontro.",
    frames: [{ ...shot(SITE.bontro.shot, "Bontro’s homepage"), date: "Aug 2026", label: "Bontro" }],
  },

  milestones: {
    // Public, verified on the site. Private overlay replaces with the App Store sequence.
    appStore: null,
    facts: [
      { value: 3, label: "platforms: web, iOS and Android", source: "Site → Work" },
      { value: 95, suffix: "+", label: "people registered for One More Day", source: "Site → Work" },
    ],
  },
};

// Private overlay: shallow merge per section; arrays and objects in the overlay replace.
export function mergeStory(base, overlay) {
  if (!overlay) return { ...base, hasDrafts: false };
  const out = { hasDrafts: true };
  for (const k of new Set([...Object.keys(base), ...Object.keys(overlay)])) out[k] = { ...(base[k] || {}), ...(overlay[k] || {}) };
  return out;
}
