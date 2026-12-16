import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import SiteFooter from "../portfolio/SiteFooter";
import { usePrefersReducedMotion } from "../lib/useReducedMotion";
import { useDialog } from "../lib/useDialog";
import { track } from "../lib/analytics";
import { SITE } from "../content/site";
import { shareMessage, shareOrCopy } from "./share";
import "../portfolio/portfolio.css";
import "./wrapped.css";

// Renders any year built by resolveYear(): a cover, chapters grouped into the
// title's parts, and a closing. Scroll drives depth; nothing moves by itself.
// With prefers-reduced-motion every effect below renders as a still layout.

const ext = { target: "_blank", rel: "noopener noreferrer" };

// In-page links go through the router so RouteScroll handles them: smooth scroll
// (unless reduced motion), then focus on the target so keyboard and
// screen-reader users land where they asked to go.
const HashLink = ({ id, ...rest }) => <Link to={{ hash: "#" + id }} {...rest} />;
const pad = (n) => String(n).padStart(2, "0");

/* ── motion primitives ─────────────────────────────────────────────── */

// Tilts its child back in perspective as it enters, settles flat at mid-screen,
// and lifts slightly as it leaves: depth that tracks the reader, not a timer.
function Depth({ children, still, axis = "x", tilt = 9, lift = 48, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rot = useTransform(scrollYProgress, [0, 0.42, 1], [tilt, 0, -tilt * 0.35]);
  const y = useTransform(scrollYProgress, [0, 0.42, 1], [lift, 0, -lift * 0.4]);
  const scale = useTransform(scrollYProgress, [0, 0.42], [0.94, 1]);
  const style = still ? undefined : { [axis === "y" ? "rotateY" : "rotateX"]: rot, y, scale };
  return (
    <div ref={ref} className={"wr-persp " + className}>
      <motion.div className="wr-depth" style={style}>
        {children}
      </motion.div>
    </div>
  );
}

function Img({ it, eager = false, className }) {
  return (
    <img
      className={className}
      src={it.src}
      alt={it.alt}
      width={it.width}
      height={it.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/* ── review-build marker (only when the private layer is present) ──── */

function DraftNote({ b }) {
  if (!b.draft) return null;
  return (
    <p className="wr-draftnote">
      <span className="wr-draftnote-k">Draft · needs your approval</span>
      {b.note && <span className="wr-draftnote-t">{b.note}</span>}
    </p>
  );
}

/* ── blocks ────────────────────────────────────────────────────────── */

function Quote({ b }) {
  return (
    <figure className="wr-quote">
      <blockquote>
        <p>{b.text}</p>
      </blockquote>
      <figcaption>{b.cite}</figcaption>
    </figure>
  );
}

function Fact({ b }) {
  return (
    <p className="wr-fact">
      <span className="wr-fact-n">{b.value}</span>
      <span className="wr-fact-l">{b.label}</span>
    </p>
  );
}

function LinkRow({ b, onOut }) {
  return (
    <ul className="wr-links">
      {b.items.map((l) => (
        <li key={l.label}>
          {l.to ? (
            <Link className="wr-link" to={l.to}>
              <span>
                {l.label} <span aria-hidden="true">→</span>
              </span>
            </Link>
          ) : (
            <a className="wr-link" href={l.href} {...ext} onClick={() => onOut?.(l.label)}>
              <span>
                {l.label} <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
              {l.note && <span className="wr-link-note">{l.note}</span>}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

function Artifact({ b, still }) {
  return (
    <a className="wr-artifact" href={b.href} {...ext}>
      {b.image && (
        <Depth still={still} tilt={7} lift={30} className="wr-artifact-shot">
          <Img it={b.image} />
        </Depth>
      )}
      <span className="wr-artifact-txt">
        {b.label && <span className="wr-kick">{b.label}</span>}
        <span className="wr-artifact-title">
          {b.title} <span aria-hidden="true">↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
        <span className="wr-artifact-body">{b.text}</span>
      </span>
    </a>
  );
}

function Figure({ b, still }) {
  return (
    <figure className={"wr-figure" + (b.variant === "inline" ? " inline" : "")}>
      <Depth still={still}>
        <Img it={b} />
      </Depth>
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
}

// Graduation: the photo opens from a narrow slit to the full frame as you scroll
// through a tall (but short-for-a-phone) section. Normal scrolling throughout.
function Reveal({ b, still }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 0.75], [34, 0]);
  const yIn = useTransform(scrollYProgress, [0, 0.75], [16, 0]);
  const round = useTransform(scrollYProgress, [0, 0.75], [999, 0]);
  const clipPath = useMotionTemplate`inset(${yIn}% ${x}% ${yIn}% ${x}% round ${round}px)`;
  const scale = useTransform(scrollYProgress, [0, 0.75], [1.16, 1]);
  const capOpacity = useTransform(scrollYProgress, [0.5, 0.85], [0, 1]);
  const capY = useTransform(scrollYProgress, [0.5, 0.85], [24, 0]);

  if (still) {
    return (
      <figure className="wr-reveal still" ref={ref}>
        <div className="wr-reveal-frame">
          <Img it={b} />
        </div>
        {b.caption && <figcaption className="wr-reveal-cap">{b.caption}</figcaption>}
      </figure>
    );
  }
  return (
    <figure className="wr-reveal" ref={ref}>
      <div className="wr-reveal-stage">
        <motion.div className="wr-reveal-frame" style={{ clipPath }}>
          <motion.img
            src={b.src}
            alt={b.alt}
            width={b.width}
            height={b.height}
            loading="lazy"
            decoding="async"
            style={{ scale }}
          />
        </motion.div>
        {b.caption && (
          <motion.figcaption className="wr-reveal-cap" style={{ opacity: capOpacity, y: capY }}>
            {b.caption}
          </motion.figcaption>
        )}
      </div>
    </figure>
  );
}

// BookBetter → Bontro: archival frames in order, each turning toward the reader.
function Archive({ b, still }) {
  return (
    <figure className="wr-archive">
      {b.label && <figcaption className="wr-kick">{b.label}</figcaption>}
      <ol className="wr-archive-list" style={{ "--n": b.items.length }}>
        {b.items.map((it, i) => (
          <li key={it.src} className={it.draft ? "is-draft" : undefined}>
            <Depth still={still} axis="y" tilt={i % 2 ? -12 : 12} lift={36 + i * 10} className="wr-archive-shot">
              <Img it={it} />
            </Depth>
            <p className="wr-archive-meta">
              {it.date && <span className="wr-archive-date">{it.date}</span>}
              {it.caption && <span>{it.caption}</span>}
            </p>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Gallery({ b, still }) {
  return (
    <ul className="wr-gallery">
      {b.items.map((it, i) => (
        <li key={it.src}>
          <figure>
            <Depth still={still} tilt={6 + i * 2} lift={30 + i * 28}>
              <Img it={it} />
            </Depth>
            {it.caption && <figcaption>{it.caption}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
  );
}

function Letter({ b }) {
  return (
    <article className="wr-letter" aria-label="Letter">
      {b.salutation && <p className="wr-letter-to">{b.salutation}</p>}
      {b.paragraphs.filter(Boolean).map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {b.signoff && <p className="wr-letter-from">{b.signoff}</p>}
    </article>
  );
}

function Block({ b, still }) {
  let el;
  switch (b.type) {
    case "p":
      el = <p className="wr-p">{b.text}</p>;
      break;
    case "pullline":
      el = <p className="wr-pull">{b.text}</p>;
      break;
    case "quote":
      el = <Quote b={b} />;
      break;
    case "fact":
      el = <Fact b={b} />;
      break;
    case "links":
      el = <LinkRow b={b} />;
      break;
    case "artifact":
      el = <Artifact b={b} still={still} />;
      break;
    case "figure":
      el = <Figure b={b} still={still} />;
      break;
    case "reveal":
      el = <Reveal b={b} still={still} />;
      break;
    case "archive":
      el = <Archive b={b} still={still} />;
      break;
    case "gallery":
      el = <Gallery b={b} still={still} />;
      break;
    case "letter":
      el = <Letter b={b} />;
      break;
    default:
      return null;
  }
  const wide = ["reveal", "archive", "gallery"].includes(b.type);
  return (
    <div className={"wr-block wr-" + b.type + "-block" + (wide ? " wide" : "") + (b.draft ? " is-draft" : "")}>
      {el}
      <DraftNote b={b} />
    </div>
  );
}

/* ── structure ─────────────────────────────────────────────────────── */

function Cover({ year, still }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // The three words recede into the page at different rates as the year begins.
  const t0 = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const t1 = useTransform(scrollYProgress, [0, 1], [0, 52]);
  const t2 = useTransform(scrollYProgress, [0, 1], [0, 66]);
  const z0 = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const z1 = useTransform(scrollYProgress, [0, 1], [0, -220]);
  const z2 = useTransform(scrollYProgress, [0, 1], [0, -320]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);
  const tilts = [
    [t0, z0],
    [t1, z1],
    [t2, z2],
  ];
  return (
    <header className="wr-cover" ref={ref}>
      <p className="wr-kick">{year.kicker}</p>
      <h1 className="wr-title">
        <span className="sr-only">{year.title}</span>
        <span className="wr-persp wr-title-words" aria-hidden="true">
          {year.words.map((w, i) => (
            <motion.span
              key={w}
              className={"wr-word w" + i}
              style={still ? undefined : { rotateX: tilts[i][0], z: tilts[i][1], opacity: fade }}
            >
              {w}
            </motion.span>
          ))}
        </span>
      </h1>
      <p className="wr-theme">{year.theme}</p>
      {year.themeQuote && (
        <p className={"wr-themequote" + (year.hasDrafts ? " is-draft" : "")}>
          “{year.themeQuote}”
          {year.hasDrafts && <span className="wr-draftnote-k"> · draft</span>}
        </p>
      )}
      <p className="wr-byline">
        <span>{year.byline}</span>
        <span>{year.asOf}</span>
      </p>
      <HashLink className="wr-begin" id={year.chapters[0].id}>
        Begin <span aria-hidden="true">↓</span>
      </HashLink>
    </header>
  );
}

function PartMark({ part, label, word, still }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  // The part word stands up off the floor as it reaches you.
  const rotateX = useTransform(scrollYProgress, [0, 1], [62, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);
  return (
    <div className={"wr-part is-" + part} ref={ref}>
      <p className="wr-kick">{label}</p>
      <div className="wr-persp">
        <motion.p className="wr-part-word" style={still ? undefined : { rotateX, opacity }}>
          {word}
        </motion.p>
      </div>
    </div>
  );
}

function Chapter({ ch, index, total, next, still }) {
  return (
    <section
      id={ch.id}
      className={"wr-chapter" + (ch.tone ? " tone-" + ch.tone : "")}
      aria-labelledby={ch.id + "-h"}
      data-chapter={index}
    >
      <div className="wr-chapter-head">
        <p className="wr-kick">
          <span className="wr-num">{pad(index + 1)}</span>
          <span className="wr-of">/ {pad(total)}</span>
          {ch.kicker && <span className="sr-only"> · {ch.kicker}</span>}
        </p>
        <h2 id={ch.id + "-h"} className="wr-chapter-title">
          {ch.title}
        </h2>
        {ch.lede && <p className={"wr-lede" + (ch.draftHead ? " is-draft" : "")}>{ch.lede}</p>}
      </div>
      <div className="wr-blocks">
        {ch.blocks.map((b, i) => (
          <Block key={(b.id || b.type) + i} b={b} still={still} />
        ))}
      </div>
      {next && (
        <HashLink className="wr-next" id={next.id}>
          <span className="wr-kick">Next · {pad(index + 2)}</span>
          <span className="wr-next-t">
            {next.title} <span aria-hidden="true">↓</span>
          </span>
        </HashLink>
      )}
    </section>
  );
}

function ShareButton({ year, className = "wr-btn", location }) {
  const [msg, setMsg] = useState("");
  const url = SITE.url + year.path;
  async function onShare() {
    const result = await shareOrCopy({ url, title: year.share?.title || year.title, text: year.share?.text || "" });
    setMsg(shareMessage(result, url));
    track("wrapped_share_clicked", { result, location });
  }
  return (
    <span className="wr-share">
      <button type="button" className={className} onClick={onShare}>
        Share this year
      </button>
      <span className="wr-share-msg" role="status" aria-live="polite">
        {msg}
      </span>
    </span>
  );
}

function ChapterIndex({ open, onClose, year, current }) {
  const ref = useRef(null);
  useDialog(open, ref, onClose);
  if (!open) return null;
  return (
    <div className="wr-index-overlay" onClick={onClose}>
      <div
        ref={ref}
        className="wr-index"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wr-index-h"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="wr-index-top">
          <h2 id="wr-index-h" className="wr-kick">
            Chapters
          </h2>
          <button type="button" className="wr-index-close" onClick={onClose} aria-label="Close chapters" data-autofocus>
            ✕
          </button>
        </div>
        <ol className="wr-index-list">
          {year.chapters.map((c, i) => (
            <li key={c.id}>
              <HashLink id={c.id} onClick={onClose} aria-current={i === current ? "location" : undefined}>
                <span className="wr-num">{pad(i + 1)}</span>
                <span>{c.title}</span>
              </HashLink>
            </li>
          ))}
        </ol>
        <ShareButton year={year} location="index" />
      </div>
    </div>
  );
}

export default function Wrapped({ year }) {
  const still = usePrefersReducedMotion();
  const [current, setCurrent] = useState(-1);
  const [indexOpen, setIndexOpen] = useState(false);
  const indexBtn = useRef(null);
  const closingRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const total = year.chapters.length;

  // Which chapter is in the middle of the screen (for the header counter).
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(Number(e.target.dataset.chapter))),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll(".wr-chapter").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [year]);

  // "Completed" = the closing came into view once. No content in the event.
  useEffect(() => {
    const el = closingRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        track("wrapped_completed", { year: year.year });
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [year]);

  let lastPart = null;
  const chapterNodes = year.chapters.map((ch, i) => {
    const mark = ch.part && ch.part !== lastPart ? <PartMark key={"part-" + ch.part} part={ch.part} label={year.parts?.[ch.part] || ""} word={year.words[["fail", "grow", "conquer"].indexOf(ch.part)] || ch.part} still={still} /> : null;
    lastPart = ch.part;
    return (
      <React.Fragment key={ch.id}>
        {mark}
        <Chapter ch={ch} index={i} total={total} next={year.chapters[i + 1]} still={still} />
      </React.Fragment>
    );
  });

  return (
    <div className={"wr" + (still ? " is-still" : "")}>
      <HashLink className="sn-skip" id="main">
        Skip to content
      </HashLink>
      <nav className="wr-bar" aria-label="2026 year in review">
        <Link className="wr-home" to="/">
          <span aria-hidden="true">←</span> Ra’Mar Wilson
        </Link>
        <span className="wr-bar-title" aria-hidden="true">
          {year.year} · {year.title}
        </span>
        <span className="wr-bar-right">
          {current > -1 && (
            <span className="wr-count" aria-hidden="true">
              {pad(current + 1)} / {pad(total)}
            </span>
          )}
          <button
            ref={indexBtn}
            type="button"
            className="wr-btn small"
            aria-haspopup="dialog"
            aria-expanded={indexOpen}
            onClick={() => setIndexOpen(true)}
          >
            Chapters
          </button>
        </span>
        <motion.span className="wr-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      </nav>
      <ChapterIndex open={indexOpen} onClose={() => setIndexOpen(false)} year={year} current={current} />

      {year.hasDrafts && (
        <p className="wr-review" role="note">
          <b>Private review build.</b> This copy includes drafts from the private folder that aren’t approved for
          publication. Each is marked “Draft · needs your approval”. Public builds never include them.
        </p>
      )}

      <main id="main" className="wr-main">
        <Cover year={year} still={still} />
        {chapterNodes}
        <section className="wr-closing" ref={closingRef} aria-labelledby="wr-closing-h">
          <h2 id="wr-closing-h" className="wr-kick">
            That’s the year so far
          </h2>
          <p className="wr-closing-theme">{year.theme}</p>
          <ShareButton year={year} className="wr-btn solid" location="closing" />
          <ul className="wr-links center">
            <li>
              <Link className="wr-link" to="/">
                <span>
                  Home <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
            <li>
              <Link className="wr-link" to="/poetry">
                <span>
                  No Clean Version <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
            <li>
              <Link className="wr-link" to="/newsletter">
                <span>
                  Between Commits <span aria-hidden="true">→</span>
                </span>
              </Link>
            </li>
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
