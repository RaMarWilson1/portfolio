// ============================================================
// 2026 — "Fail. Grow. Conquer."  PUBLISHED
//
// The year, in order. Every personal photograph, reflection and the letter
// below was explicitly approved for publication by Ra’Mar (December 16, 2026).
// Photographs live in public/wrapped/2026/ with all metadata removed.
//
// Still private (private/draft.js, never deployed): an unused alternative line.
// Never published: the room/dancing video, the One More Day video, financial
// records, and interview material that isn't on this page.
//
// Editorial rule: every line is something that happened in 2026, a memory
// from 2026, context a 2026 moment needs, or a reflection Ra’Mar shared about
// the year. Dates are when the thing happened, never a file date.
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
const photo = (name, width, height, alt) => ({ src: `/wrapped/2026/${name}.webp`, width, height, alt });

const P = {
  gradTree: photo("graduation-tree", 1024, 1536, "Ra’Mar in a graduation gown and kente stole, standing under a flowering tree"),
  gradPortrait: photo("graduation-portrait", 1024, 1536, "Ra’Mar smiling in his graduation gown and stole, holding his cap"),
  merch: photo("one-more-day-merch", 880, 860, "A navy beanie with an embroidered One More Day sunrise logo"),
  fishing: photo("fishing", 1152, 1536, "Ra’Mar on a dock holding up a fish he caught, fist in the air"),
  gathering: photo("outdoor-gathering", 590, 1380, "Ra’Mar at an outdoor party in the woods, in a white tee and sunglasses"),
  museum: photo("museum-visit", 1400, 1050, "An elephant exhibit in a museum rotunda, visitors below"),
  bbHome: photo("bookbetter-home", 1015, 1750, "BookBetter’s mobile homepage: the booking platform built for independent pros"),
  bbShowcase: photo("bookbetter-march-showcase", 1024, 880, "BookBetter’s search page listing RayBlendz"),
  champs: photo("intramural-champions", 1179, 1158, "Eight players in matching St. Joe’s shirts, arms around each other on a gym court under championship banners"),
  founder: photo("meet-the-founder", 709, 709, "Bontro’s “Meet the founder” post: Ra’Mar, barber to founder"),
};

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
    lines: ["I thought I’d have it figured out by May.", "I didn’t."],
    // Bontro repository: first commit February 4, 2026 (as BookBetter).
    early: [{ id: "bb", date: "Feb 2026", source: "Building on the side", title: "BookBetter, first commit", to: "#bookbetter-to-bontro" }],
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
    // Merch store shipped February 24, 2026; first Printful fulfilment February 25–26.
    date: "February 2026",
    lines: ["My first merchandise drop.", "Something that once existed in my head was now something I could hold."],
    photo: P.merch,
    shot: shot(SITE.oneMoreDay.shot, "One More Day’s homepage"),
  },

  // Spring semester.
  court: {
    bands: ["One more run", "Intramural champions"],
    date: "Spring 2026",
    title: "Intramural champions.",
    line: "Basketball took a backseat this year, but we still got our runs in.",
    photo: P.champs,
  },

  // May 13, 2026: SJU College of Arts and Sciences ceremony (sju.edu).
  graduation: {
    mask: ["Class", "of 2026"],
    // Site → About (“first-generation college graduate”).
    headline: "First-generation college graduate.",
    place: "Saint Joseph’s University · B.S. Computer Science",
    date: "May 13, 2026",
    photo: P.gradTree,
  },

  // May–August. The three Between Commits titles are the evidence, verbatim
  // from /api/posts, in the order they were published.
  next: {
    date: "May – August 2026",
    title: "So, what’s next?",
    lines: ["I graduated without a career job lined up.", "It wasn’t how I imagined life after college.", "But I kept building."],
    photo: P.gradPortrait,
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
    lines: ["An idea I’d carried since sophomore year.", "This year, I finally built it."],
    before: [
      { ...P.bbShowcase, date: "Mar 2026", label: "BookBetter" },
      { ...P.bbHome, date: "Mar 2026", label: "BookBetter" },
    ],
    after: { ...shot(SITE.bontro.shot, "Bontro’s homepage"), label: "Bontro" },
  },

  // Apple's emails: version 1.0 rejected in five reviews (July 2, 3, 6, 7, 15),
  // approved July 17, 2026 ("Welcome to the App Store").
  milestones: {
    appStore: { rejections: 5, label: "App Store rejections.", date: "July 17, 2026.", approved: "Approved.", reaction: "I screamed." },
  },

  // Fall. /api/poems: “Smudge” is No Clean Version 001; its filmed reading is
  // dated September 30, 2026. “Realization” was published September 30, 2026.
  poetry: {
    series: "No Clean Version",
    title: "Smudge",
    date: "Sept 30, 2026",
    also: { title: "Realization", date: "Sept 2026" },
    lines: ["This year, I started writing poetry.", "Some things are easier to write than they are to say."],
    to: "/poetry",
  },

  // Year-wide.
  life: {
    title: "Not everything worth remembering was an accomplishment.",
    photos: [
      { ...P.fishing, label: "Fishing." },
      { ...P.gathering, label: "Friends." },
      { ...P.museum, label: "Wonder." },
    ],
  },

  // December 4: the official launch announcement (separate from July's approval).
  launch: { name: "Bontro.", line: "Officially launched.", date: "December 4, 2026", day: 4, photo: P.founder, from: "Feb", to: "Dec" },
  // Early December. No customer details, amount or day.
  spotlight: {
    anchor: "first-customer",
    value: 1,
    label: "First paying customer.",
    lines: ["I was building another feature when it happened.", "This was one of my proudest moments of the year."],
    date: "December 2026",
  },

  finale: {
    words: meta.words,
    lines: ["I don’t have everything figured out.", "But if I can get 0.001% better every day, that’s all that matters."],
  },

  letter: {
    letter: {
      salutation: "Dear future me,",
      paragraphs: [
        "Did we do it?\nDid we set out to become everything we dreamt of?",
        "I’m gonna put in the work so you can get where you want.\nI got your back, I promise.",
        "And don’t forget to wonder.\nWork isn’t everything.\nRemember to love.",
      ],
      signoff: "— Ra’Mar, 22",
      date: "December 2026",
    },
    closing: meta.theme,
    signoff: "— Ra’Mar",
  },
};

// Private overlay: shallow merge per section; values in the overlay replace.
// A section that is null in the base is taken whole from the overlay.
// Homepage 2026 entry: the graduation photograph behind the poster.
export const home = { photo: P.gradTree };

export function mergeStory(base, overlay) {
  if (!overlay || !Object.keys(overlay).length) return { ...base, hasDrafts: false };
  const out = { hasDrafts: true };
  for (const k of new Set([...Object.keys(base), ...Object.keys(overlay)])) {
    const b = base[k];
    const o = overlay[k];
    out[k] = o === undefined ? b : b == null ? o : { ...b, ...o };
  }
  return out;
}

export default story;
