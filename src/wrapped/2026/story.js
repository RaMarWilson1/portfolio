// ============================================================
// 2026 — "Fail. Grow. Conquer."  PUBLIC LAYER
//
// Only material already public on ramarwilson.com (About, Work, Tools,
// Experience, No Clean Version, Between Commits) or in this repo. Each field
// notes its source. Direct quotes are verbatim from the live site.
//
// Private photographs, owner-reported milestones, personal lines and the
// closing letter come from the private overlay (private/draft.js → `story`),
// which exists only in Ra’Mar’s local review build and resolves to null in
// every public build. A value of null here means "private until approved":
// the section renders its public version instead. To publish an item, move it
// here (and its image into public/wrapped/2026/, metadata removed).
// ============================================================
import { SITE } from "../../content/site.js";

const shot = (src, alt, extra = {}) => ({ src, alt, width: 1000, height: 666, ...extra });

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
    // The year isn't over: say when this was written instead of implying December happened.
    asOf: "Written December 15, 2026",
  },

  semester: {
    date: "Spring 2026",
    title: "The last semester.",
    // Site → About / Contact, restated.
    sub: "Finishing a Computer Science degree, building on the side, applying for engineering roles.",
    line: null, // private
    entries: [
      // Site → homepage “Currently”, verbatim.
      { id: "currently", date: "2026", source: "Currently, on my homepage", title: "Looking for the right engineering team in NYC / Northern NJ", kind: "status" },
      // Site → Tools & experiments, verbatim; screenshot archived Aug 2026.
      {
        id: "tracker",
        date: "2026",
        source: "Built along the way",
        title: "Internship Tracker",
        text: "Tracks my job applications and pulls updates from Gmail. I built it because I got tired of spreadsheets.",
        image: shot("/projects/internship-tracker.jpg", "Internship Tracker, a dashboard of job applications"),
      },
      // /api/posts: Between Commits issue 1, April 24, 2026.
      { id: "bc1", date: "Apr 24, 2026", source: "Between Commits · Issue 01", title: "Why I Built Two Layers of Moderation", kind: "issue", href: "https://betweencommits.beehiiv.com/p/why-i-built-two-layers-of-moderation-and-why-one-was-never-going-to-be-enough" },
      // /api/poems: “Smudge”, No Clean Version 001, Apr 2026.
      { id: "smudge", date: "Apr 2026", source: "No Clean Version · 001", title: "“Smudge”", kind: "poem", to: "/poetry" },
    ],
  },

  omd: {
    name: "One More Day",
    // Site → Work → One More Day, verbatim.
    lede: "A free mental-health platform built around one idea: help someone make it through one more day.",
    // Site → Work → One More Day (“more than 95 registered users, with roughly half returning”).
    stat: { value: 95, suffix: "+", label: "registered users, roughly half returning" },
    launched: null, // private (owner-reported launch timing)
    photo: null, // private (merch photo)
    shot: shot(SITE.oneMoreDay.shot, "One More Day’s homepage"),
    href: SITE.oneMoreDay.web,
  },

  graduation: {
    mask: ["Class", "of 2026"],
    // Site → About (“first-generation college graduate”).
    headline: "First-generation college graduate.",
    place: "Saint Joseph’s University · Computer Science",
    date: "Class of 2026",
    photo: null, // private: graduation photographs
    portrait: null,
    line: null,
  },

  court: {
    bands: ["Open runs", "Two years"],
    // Site → Tools → OpenRuns, verbatim.
    quote: "I ran open runs at school for two years, so I built the tool we needed.",
    cite: "On building OpenRuns",
    shot: shot("/projects/openruns.jpg", "OpenRuns, a sign-up page for pickup basketball runs"),
    href: "https://openruns-snowy.vercel.app/",
    champion: null, // private (owner-reported championship)
  },

  life: {
    title: "Remember to live.",
    // Site → homepage “Off the clock”, verbatim.
    quote: "Cars, basketball, and a camera. The stuff that keeps me steady while I build. It all feeds the work more than it competes with it.",
    cite: "Off the clock",
    photos: [], // private
    lines: [], // private
    to: "/photography",
  },

  evolution: {
    from: "BookBetter",
    to: "Bontro",
    origin: null, // private (owner-reported origin)
    // Rename is public (repo history, July 2026). No reason given on purpose.
    line: "It started as BookBetter. This year it became Bontro.",
    // Site → Work → Bontro, verbatim.
    detail: "Bontro lets professionals run their business without giving up a percentage of every booking.",
    before: [], // private (March 2026 BookBetter screenshots)
    after: { ...shot(SITE.bontro.shot, "Bontro’s homepage"), date: "Aug 2026", label: "Bontro" },
    links: [
      { label: "bontro.co", href: SITE.bontro.web },
      { label: "Get the app", href: SITE.bontro.app },
    ],
  },

  milestones: {
    appStore: null, // private (owner-reported)
    // Site → Work → Bontro (“live on the web, iOS, and Android”).
    fact: { value: 3, label: "platforms, live", detail: "Web, iOS and Android." },
  },

  creativity: {
    title: "Written raw.",
    // Site → /poetry series description, and the newsletter's purpose.
    sub: "Poems written raw, and read the same way. Notes from building, between commits.",
    // /api/poems — only poems with a published month in 2026.
    poems: [
      { title: "Smudge", date: "Apr 2026" },
      { title: "Stage", date: "Aug 2026" },
      { title: "Realization", date: "Sept 2026" },
      { title: "Ba Dup", date: "Oct 2026" },
      { title: "What Teeth Remember", date: "Oct 2026" },
      { title: "Stop.", date: "Oct 2026" },
    ],
    // /api/posts — every 2026 issue, titles verbatim.
    issues: [
      { title: "Why I Built Two Layers of Moderation", date: "Apr 24" },
      { title: "Degrees, deeds, and a rebuilt transmission.", date: "May 29" },
      { title: "Still in the basement. Still building.", date: "Jul 6" },
      { title: "July was humbling. I’m still building.", date: "Aug 7" },
    ],
    growth: null, // private
    excerpt: null, // private (Realization excerpt needs approval)
    links: [
      { label: "Read No Clean Version", to: "/poetry" },
      { label: "Between Commits", to: "/newsletter" },
    ],
  },

  finale: {
    words: meta.words,
    // Between Commits issue 4, August 7, 2026 — his own words, public.
    line: "July was humbling. I’m still building.",
    cite: "Between Commits · Aug 7, 2026",
    conquer: null, // private (owner's own definition of Conquer)
  },

  letter: {
    letter: null, // private: the closing letter
    closing: meta.theme,
    signoff: "— Ra’Mar",
  },
};

// Private overlay: shallow merge per section; values in the overlay replace.
export function mergeStory(base, overlay) {
  if (!overlay) return { ...base, hasDrafts: false };
  const out = { hasDrafts: true };
  for (const k of new Set([...Object.keys(base), ...Object.keys(overlay)])) out[k] = { ...(base[k] || {}), ...(overlay[k] || {}) };
  return out;
}

export default story;
