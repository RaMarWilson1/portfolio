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
  // Each act opens on a location plate: the same Wikimedia Commons photographs the
  // homepage journey uses (attributed in the credits). The place names are the
  // homepage's own labels; they say where the story is set, not where a given
  // month was spent.
  parts: {
    fail: { label: "Part one", place: "Philadelphia", note: "Saint Joseph’s University", plate: "/journey/philly" },
    grow: { label: "Part two", place: "Mays Landing", note: "South Jersey · Home", plate: "/journey/mays" },
    conquer: { label: "Part three", place: "New York", note: "Where I’m headed", plate: "/journey/nyc" },
  },
  credits: [
    { role: "Written, designed and built by", names: ["Ra’Mar Wilson"] },
    { role: "Location plates", names: ["Philadelphia, Mays Landing and New York skylines via Wikimedia Commons (CC BY-SA)"] },
    { role: "Music", names: ["None, on purpose"] },
    { role: "Set in", names: ["Mays Landing → Philadelphia → New York"] },
  ],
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
    id: "one-more-day",
    part: "grow",
    kicker: "Chapter two",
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
    id: "class-of-2026",
    part: "grow",
    kicker: "Chapter three",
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
    kicker: "Chapter four",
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
    id: "launch",
    part: "conquer",
    kicker: "Chapter six",
    title: "Live on three platforms",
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
    id: "realization",
    part: "conquer",
    kicker: "Chapter seven",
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
