// ============================================================
// 2026 — "Fail. Grow. Conquer."  PUBLIC LAYER
//
// Everything in this file is already public on ramarwilson.com (About, Work,
// Tools, Experience, No Clean Version, Between Commits) or in the repo's public
// issue tracker. Each block notes its source. Direct quotes are reproduced
// exactly from the live site; anything else is a plain restatement of a fact
// the site already states.
//
// Personal stories, owner-reported numbers, photographs and the closing letter
// live in the private overlay (src/wrapped/2026/private/, gitignored) until Ra’Mar
// approves each one. To publish an item, move it here. See src/wrapped/README.md.
// ============================================================
import { SITE } from "../../content/site.js";

const shot = (src, alt) => ({ src, alt, width: 1000, height: 666 });

// Screenshots of the live products, first committed to this repo on
// 2026-08-05 — that's their archival date. Captions name what they are; they
// don't claim a month the product launched.
const SHOTS = {
  omd: { ...shot(SITE.oneMoreDay.shot, "One More Day’s homepage"), date: "Aug 2026", kind: "shot", label: "One More Day · screenshot" },
  bontro: { ...shot(SITE.bontro.shot, "Bontro’s homepage"), date: "Aug 2026", kind: "shot", label: "Bontro · screenshot" },
};

export const meta = {
  year: 2026,
  path: "/2026",
  title: "Fail. Grow. Conquer.",
  words: ["Fail.", "Grow.", "Conquer."],
  kicker: "2026 · A year in review",
  byline: "Ra’Mar Wilson",
  // Public in issue #3. The longer quote is in the private layer.
  theme: "0.001% better every day.",
  // The year isn't over: say when this was written instead of implying December happened.
  asOf: "Written December 15, 2026, before the year was out.",

  // Fail. Grow. Conquer. is one continuous idea, not three places. Each act
  // opens on the whole phrase with its word lit, over that stretch of the
  // year's own archive: things Ra’Mar made or published, with their real dates
  // (shown as "2026" where the month isn't known). Items appear in date order.
  acts: {
    fail: {
      label: "Part one",
      items: [
        // /api/poems: “Smudge”, No Clean Version 001, Apr 2026.
        { id: "smudge", kind: "text", when: "2026-04", date: "Apr 2026", label: "No Clean Version · 001", text: "“Smudge”" },
        // /api/posts: Between Commits issue 1, April 24, 2026.
        { id: "bc1", kind: "text", when: "2026-04", date: "Apr 24, 2026", label: "Between Commits · 01", text: "Why I Built Two Layers of Moderation (And Why One Was Never Going to Be Enough)" },
        // Site → homepage “Currently”, verbatim. (The Internship Tracker built for
        // this search appears in the chapter itself, so it isn't repeated here.)
        { id: "currently", kind: "text", date: "2026", label: "Currently, on my homepage", text: "Looking for the right engineering team in NYC / Northern NJ" },
      ],
    },
    grow: {
      label: "Part two",
      items: [
        // Site → About.
        { id: "class", kind: "text", when: "2026-05", date: "2026", label: "Class of 2026", text: "Saint Joseph’s University. Computer Science." },
        // /api/posts: Between Commits issue 2, May 29, 2026.
        { id: "bc2", kind: "text", when: "2026-05", date: "May 29, 2026", label: "Between Commits · 02", text: "Degrees, deeds, and a rebuilt transmission." },
        { id: "omd", when: "2026-08", ...SHOTS.omd },
        // /api/poems: “Realization”, Sept 2026.
        { id: "realization", kind: "text", when: "2026-09", date: "Sept 2026", label: "No Clean Version", text: "“Realization”" },
      ],
    },
    conquer: {
      label: "Part three",
      items: [
        // /api/posts: Between Commits issue 4, August 7, 2026 — his own words.
        { id: "bc4", kind: "text", when: "2026-08", date: "Aug 7, 2026", label: "Between Commits · 04", text: "July was humbling. I’m still building." },
      ],
    },
  },

  // The homepage feature: a few real frames from the year, in date order.
  home: [
    { id: "class", kind: "text", when: "2026-05", date: "2026", label: "Class of 2026", text: "Saint Joseph’s University" },
    { id: "omd", when: "2026-08", ...SHOTS.omd },
    { id: "realization", kind: "text", when: "2026-09", date: "Sept 2026", label: "No Clean Version", text: "“Realization”" },
    { id: "bontro", when: "2026-08", ...SHOTS.bontro },
  ],

  credits: [{ role: "Written, designed and built by", names: ["Ra’Mar Wilson"] }],
  share: {
    title: "Fail. Grow. Conquer. — Ra’Mar Wilson’s 2026",
    text: "Ra’Mar Wilson’s 2026, in eight chapters.",
  },
};

export const chapters = [
  {
    id: "fail",
    part: "fail",
    kicker: "Chapter one",
    title: "The final semester",
    // Site: About ("I balanced school, work, and building a business…"), Contact, Tools.
    lede: "Finishing a Computer Science degree, building on the side, and applying for engineering roles, all at the same time.",
    blocks: [
      {
        type: "quote",
        // Site → About, verbatim.
        text: "I balanced school, work, and building a business at the same time. I learned by shipping, finding what didn’t work, fixing it, and continuing to improve.",
        cite: "From my About page",
      },
      {
        type: "artifact",
        aside: true,
        // Site → Tools & experiments, verbatim.
        label: "Built along the way",
        title: "Internship Tracker",
        text: "Tracks my job applications and pulls updates from Gmail. I built it because I got tired of spreadsheets.",
        href: "https://internship-tracker-two.vercel.app",
        image: shot("/projects/internship-tracker.jpg", "Internship Tracker, a dashboard of job applications"),
      },
    ],
  },
  {
    id: "class-of-2026",
    part: "grow",
    kicker: "Chapter two",
    title: "Class of 2026",
    // Site → About ("Computer Science degree from Saint Joseph’s University… first-generation college graduate").
    lede: "Computer Science, Saint Joseph’s University. A first-generation college graduate.",
    blocks: [
      {
        type: "quote",
        // Site → Tools → OpenRuns, verbatim.
        text: "I ran open runs at school for two years, so I built the tool we needed.",
        cite: "On building OpenRuns",
      },
      {
        type: "links",
        items: [
          { label: "OpenRuns", href: "https://openruns-snowy.vercel.app/" },
          // Between Commits issue 2 — title and date verified against /api/posts.
          { label: "“Degrees, deeds, and a rebuilt transmission.”", note: "Between Commits · May 29, 2026", href: "https://betweencommits.beehiiv.com/p/degrees-deeds-and-a-rebuilt-transmission" },
        ],
      },
    ],
  },
  {
    id: "starting-over",
    part: "grow",
    kicker: "Chapter three",
    title: "Starting over",
    // Site → About ("I’ve cut hair for about six years… That experience became the foundation for Bontro").
    lede: "About six years behind the chair turned into a company.",
    blocks: [
      {
        type: "quote",
        // Site → About, verbatim.
        text: "I lived through the mess of managing appointments, payments, and clients through my phone, so I built the product I wished I had.",
        cite: "From my About page",
      },
      // The rename is public (repo history, July 2026: "Bontro rebrand"). No reason given here on purpose.
      { type: "p", text: "It started as BookBetter. This year it became Bontro." },
      {
        id: "origins",
        type: "archive",
        label: "From BookBetter to Bontro",
        items: [{ ...shot(SITE.bontro.shot, "Bontro’s booking and payments website"), date: "Now", caption: "Bontro" }],
      },
    ],
  },
  {
    id: "one-more-day",
    part: "grow",
    kicker: "Chapter four",
    title: "One More Day",
    // Site → Work → One More Day, verbatim.
    lede: "A free mental-health platform built around one idea: help someone make it through one more day.",
    blocks: [
      {
        id: "omd-users",
        type: "fact",
        aside: true,
        value: "95+",
        label: "registered users, with roughly half returning",
        // Site → Work → One More Day ("more than 95 registered users, with roughly half returning").
      },
      {
        type: "p",
        // Site → Work → One More Day, condensed.
        text: "Mood tracking, private journaling, an anonymous community, moderation, and crisis detection that routes people to real resources when concerning language appears.",
      },
      { type: "links", items: [{ label: "See One More Day", href: SITE.oneMoreDay.web }] },
    ],
  },
  {
    id: "remember-to-live",
    part: "grow",
    kicker: "Chapter five",
    title: "Remember to live",
    lede: "Work isn’t the whole year.",
    blocks: [
      {
        type: "quote",
        // Site → homepage "Off the clock", verbatim.
        text: "Cars, basketball, and a camera. The stuff that keeps me steady while I build. It all feeds the work more than it competes with it.",
        cite: "Off the clock",
      },
      { type: "links", items: [{ label: "Photography", to: "/photography" }] },
    ],
  },
  {
    id: "realization",
    part: "grow",
    kicker: "Chapter six",
    title: "Realization",
    // Site → /poetry series description ("Written raw. Read the same way.").
    lede: "No Clean Version: poems written raw, and read the same way.",
    blocks: [
      // Poem title and month verified on /api/poems (“Realization”, Sept 2026).
      { type: "p", text: "In September I published “Realization.”" },
      { type: "links", items: [{ label: "Read No Clean Version", to: "/poetry" }, { label: "Between Commits", to: "/newsletter" }] },
    ],
  },
  {
    id: "still-building",
    part: "conquer",
    kicker: "Chapter seven",
    // “Still building” is his own refrain: Between Commits issues 3 and 4 (Jul 6, Aug 7).
    // Conquer doesn’t mean arriving; it means still going.
    title: "Still building",
    // Site → Work → Bontro.
    lede: "Bontro is live on the web, iOS, and Android: booking and payments for barbers, stylists, nail techs, tattoo artists, bakers, and other independent pros.",
    blocks: [
      {
        type: "quote",
        // Site → Work → Bontro, verbatim.
        text: "Bontro lets professionals run their business without giving up a percentage of every booking.",
        cite: "From my Work page",
      },
      {
        type: "links",
        items: [
          { label: "Open bontro.co", href: SITE.bontro.web },
          { label: "Get the app", href: SITE.bontro.app },
        ],
      },
    ],
  },
  {
    id: "dear-future-me",
    part: "conquer",
    kicker: "Chapter eight",
    title: "Dear future me",
    lede: "",
    tone: "quiet",
    blocks: [{ id: "closing-line", type: "pullline", text: "0.001% better every day." }],
  },
];

export default { meta, chapters };
