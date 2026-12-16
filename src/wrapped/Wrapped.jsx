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

// Renders any year built by resolveYear(): a title card, then one continuous
// story. Each act (Fail. Grow. Conquer. — one idea, not three destinations)
// opens on that stretch of the year's own archive, laid out like prints and
// index cards on a table in date order. Chapters are paced as split (text
// beside a held photo or film) or single-column, ending in a short sign-off.
// Scroll drives every movement; nothing moves by itself or captures the scroll.
// Two kinds of depth, on purpose:
//   • photographs get a slow push-in inside their frame (the documentary move)
//   • screens and objects tilt in perspective (things you could pick up)
// With prefers-reduced-motion all of it renders as a still, readable page.

const ext = { target: "_blank", rel: "noopener noreferrer" };
const pad = (n) => String(n).padStart(2, "0");
const WIDE = new Set(["reveal", "archive", "gallery"]);
const PART_ORDER = ["fail", "grow", "conquer"];

// In-page links go through the router so RouteScroll handles them: smooth
// scroll (unless reduced motion), then focus on the target.
const HashLink = ({ id, ...rest }) => <Link to={{ hash: "#" + id }} {...rest} />;

/* ── image primitives ──────────────────────────────────────────────── */

function Img({ it, eager = false, className, style }) {
  return (
    <img
      className={className}
      style={style}
      src={it.src}
      alt={it.alt}
      width={it.width}
      height={it.height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

// Objects: tilt back in perspective on the way in, settle flat mid-screen.
function Tilt({ children, still, axis = "x", tilt = 9, lift = 48, className = "" }) {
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

// Photographs: the frame stays put, the picture inside slowly pushes in while
// it's on screen — the camera leaning toward the moment.
function Photo({ it, still, push = 1, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.02, 1.02 + 0.12 * push]);
  const y = useTransform(scrollYProgress, [0, 1], ["-2.5%", "2.5%"]);
  return (
    <div
      ref={ref}
      className={"wr-photo " + className}
      style={it.width && it.height ? { aspectRatio: `${it.width} / ${it.height}`, "--ar": it.width / it.height } : undefined}
    >
      <motion.div className="wr-photo-in" style={still ? undefined : { scale, y }}>
        <Img it={it} />
      </motion.div>
    </div>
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

function LinkRow({ b }) {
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
            <a className="wr-link" href={l.href} {...ext}>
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
        <Tilt still={still} tilt={7} lift={30} className="wr-artifact-shot">
          <Img it={b.image} />
        </Tilt>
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
    <figure className={"wr-figure" + (b.object ? " is-object" : "") + (b.size === "small" ? " is-small" : "")}>
      {b.object ? (
        <Tilt still={still}>
          <Img it={b} />
        </Tilt>
      ) : (
        <Photo it={b} still={still} />
      )}
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
}

// A film, screened on request: poster + one big play button; native controls
// (and captions, once written) after that. Never autoplays, never preloads.
function Video({ b }) {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const play = () => {
    setStarted(true);
    track("wrapped_video_played", { muted: !!b.muted });
    requestAnimationFrame(() => {
      const v = ref.current;
      if (!v) return;
      v.focus();
      v.play().catch(() => {});
    });
  };
  const portrait = b.height > b.width;
  return (
    <figure className={"wr-video" + (portrait ? " is-portrait" : "")}>
      <div className="wr-video-frame" style={{ aspectRatio: `${b.width} / ${b.height}` }}>
        <video
          ref={ref}
          src={b.src}
          poster={b.poster}
          preload="none"
          playsInline
          controls={started}
          muted={b.muted || undefined}
          loop={b.loop || undefined}
          width={b.width}
          height={b.height}
          aria-label={b.title}
          tabIndex={started ? 0 : -1}
        >
          {b.captions && b.captionsDone && <track kind="captions" srcLang="en" label="English" src={b.captions} default />}
        </video>
        {!started && (
          <button type="button" className="wr-play" onClick={play}>
            <span className="wr-play-i" aria-hidden="true" />
            <span className="wr-play-t">
              Play <span className="sr-only">“{b.title}”</span>
              {b.duration && <span className="wr-play-d"> · {b.duration}</span>}
              {b.muted && <span className="wr-play-d"> · no sound</span>}
            </span>
          </button>
        )}
      </div>
      <figcaption>
        {b.title}
        {b.captions && !b.captionsDone && <span className="wr-video-cc"> · captions in progress</span>}
      </figcaption>
    </figure>
  );
}

// Graduation: the frame opens from a narrow arch to the full photograph as you
// scroll through a tall section. Normal scrolling throughout.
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
          <motion.img src={b.src} alt={b.alt} width={b.width} height={b.height} loading="lazy" decoding="async" style={{ scale }} />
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

// BookBetter → Bontro: archival frames in order on a dated rail, each turning
// toward the reader as it arrives.
function Archive({ b, still }) {
  return (
    <figure className="wr-archive">
      {b.label && <figcaption className="wr-kick">{b.label}</figcaption>}
      <ol className="wr-archive-list" style={{ "--n": b.items.length }}>
        {b.items.map((it, i) => (
          <li key={it.src} className={it.draft ? "is-draft" : undefined}>
            <Tilt still={still} axis="y" tilt={i % 2 ? -12 : 12} lift={36 + i * 10} className="wr-archive-shot">
              <Img it={it} />
            </Tilt>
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

// Life outside work: three photographs at different depths, each pushing in
// at its own pace.
function Gallery({ b, still }) {
  return (
    <ul className="wr-gallery">
      {b.items.map((it, i) => (
        <li key={it.src}>
          <figure>
            <Photo it={it} still={still} push={0.7 + i * 0.25} />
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

function blockBody(b, still) {
  switch (b.type) {
    case "p":
      return <p className="wr-p">{b.text}</p>;
    case "pullline":
      return <p className="wr-pull">{b.text}</p>;
    case "quote":
      return <Quote b={b} />;
    case "fact":
      return <Fact b={b} />;
    case "links":
      return <LinkRow b={b} />;
    case "artifact":
      return <Artifact b={b} still={still} />;
    case "figure":
      return <Figure b={b} still={still} />;
    case "video":
      return <Video b={b} />;
    case "reveal":
      return <Reveal b={b} still={still} />;
    case "archive":
      return <Archive b={b} still={still} />;
    case "gallery":
      return <Gallery b={b} still={still} />;
    case "letter":
      return <Letter b={b} />;
    default:
      return null;
  }
}

function Block({ b, still }) {
  const el = blockBody(b, still);
  if (!el) return null;
  return (
    <div className={"wr-block wr-" + b.type + "-block" + (WIDE.has(b.type) ? " wide" : "") + (b.draft ? " is-draft" : "")}>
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
  const r0 = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const r1 = useTransform(scrollYProgress, [0, 1], [0, 52]);
  const r2 = useTransform(scrollYProgress, [0, 1], [0, 66]);
  const z0 = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const z1 = useTransform(scrollYProgress, [0, 1], [0, -220]);
  const z2 = useTransform(scrollYProgress, [0, 1], [0, -320]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);
  const words = [
    [r0, z0],
    [r1, z1],
    [r2, z2],
  ];
  return (
    <header className="wr-cover" ref={ref}>
      <p className="wr-kick">{year.kicker}</p>
      <h1 className="wr-title">
        <span className="sr-only">{year.title}</span>
        <span className="wr-persp wr-title-words" aria-hidden="true">
          {year.words.map((w, i) => (
            <motion.span key={w} className={"wr-word w" + i} style={still ? undefined : { rotateX: words[i][0], z: words[i][1], opacity: fade }}>
              {w}
            </motion.span>
          ))}
        </span>
      </h1>
      <p className="wr-theme">{year.theme}</p>
      {year.themeQuote && (
        <p className={"wr-themequote" + (year.hasDrafts ? " is-draft" : "")}>
          “{year.themeQuote}”{year.hasDrafts && <span className="wr-draftnote-k"> · draft</span>}
        </p>
      )}
      <p className="wr-byline">
        <span>{year.byline}</span>
        <span>{year.asOf}</span>
      </p>
      <ol className="wr-toc" aria-label="Chapters">
        {year.chapters.map((c, i) => (
          <li key={c.id}>
            <HashLink id={c.id}>
              <span className="wr-num">{pad(i + 1)}</span> {c.title}
            </HashLink>
          </li>
        ))}
      </ol>
    </header>
  );
}

// One archive item, as it might sit on a table: a photograph or screenshot as
// a print with a paper border, or a newsletter issue / poem as an index card.
// Every item carries its real date (just "2026" when the month isn't known).
function ArchiveItem({ it, style, className = "" }) {
  const isText = it.kind === "text";
  return (
    <figure className={"wr-item is-" + (it.kind || "photo") + (it.draft ? " is-draft" : "") + " " + className} style={style}>
      {isText ? (
        <div className="wr-card">
          <p className="wr-card-label">{it.label}</p>
          <p className="wr-card-text">{it.text}</p>
        </div>
      ) : (
        <div className="wr-print" style={it.width && it.height ? { aspectRatio: `${it.width} / ${it.height}` } : undefined}>
          <Img it={it} />
        </div>
      )}
      <figcaption className="wr-stamp">
        {it.date && <span className="wr-stamp-date">{it.date}</span>}
        {!isText && it.label && <span>{it.label}</span>}
      </figcaption>
    </figure>
  );
}

// Each item rises from depth onto the table, in date order.
function ActItem({ it, i, n, progress, still }) {
  const tilt = [-3.2, 2.4, -1.6, 2.8, -2.2, 1.4][i % 6];
  const a = 0.05 + (i / Math.max(n, 1)) * 0.5;
  const z = useTransform(progress, [a, a + 0.32], [-520, 0]);
  const y = useTransform(progress, [a, a + 0.32], [90, 0]);
  const rotateX = useTransform(progress, [a, a + 0.32], [38, 0]);
  const opacity = useTransform(progress, [a, a + 0.18], [0, 1]);
  return (
    <li className={"wr-act-li is-" + (it.kind || "photo")}>
      <motion.div style={still ? { rotate: tilt } : { z, y, rotateX, opacity, rotate: tilt }} className="wr-act-motion">
        <ArchiveItem it={it} />
      </motion.div>
      {it.draft && it.note && <p className="wr-draftnote"><span className="wr-draftnote-k">Draft</span><span className="wr-draftnote-t">{it.note}</span></p>}
    </li>
  );
}

// An act is a moment in one continuous idea, not a destination: the whole
// phrase is shown with this act's word lit, over that stretch of the year's
// own archive, and (where there is one) a line in Ra’Mar’s own words.
function ActOpener({ part, act, words, index, still }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center 45%"] });
  const items = act.items || [];
  return (
    <section className={"wr-act is-" + part} ref={ref} aria-label={`${act.label}: ${words[index]}`}>
      <div className="wr-act-head">
        <p className="wr-kick">{act.label}</p>
        <p className="wr-act-words" aria-hidden="true">
          {words.map((w, i) => (
            <span key={w} className={i === index ? "on" : undefined}>
              {w}
            </span>
          ))}
        </p>
        {act.epigraph && (
          <figure className={"wr-act-epi" + (act.epigraph.draft ? " is-draft" : "")}>
            <blockquote>
              <p>{act.epigraph.text}</p>
            </blockquote>
            <figcaption>{act.epigraph.cite}</figcaption>
            {act.epigraph.draft && act.epigraph.note && (
              <p className="wr-draftnote">
                <span className="wr-draftnote-k">Draft · needs your approval</span>
                <span className="wr-draftnote-t">{act.epigraph.note}</span>
              </p>
            )}
          </figure>
        )}
      </div>
      {items.length > 0 && (
        <ol className="wr-act-items wr-persp" aria-label={`From the archive, ${act.label.toLowerCase()}`}>
          {items.map((it, i) => (
            <ActItem key={it.id || it.src || it.text} it={it} i={i} n={items.length} progress={scrollYProgress} still={still} />
          ))}
        </ol>
      )}
    </section>
  );
}

// Chapter layout: header → any wide opener (e.g. the graduation reveal) →
// body. If one block is marked `aside`, the body is a split: text on the left,
// that photo/film/fact held beside it on wide screens. Wide pieces that come
// after the text (an archive, a gallery) close the chapter at full width.
function Chapter({ ch, index, total, next, still }) {
  const asideAt = ch.blocks.findIndex((b) => b.aside && !WIDE.has(b.type));
  const aside = asideAt > -1 ? ch.blocks[asideAt] : null;
  const rest = ch.blocks.filter((_, i) => i !== asideAt);
  const firstFlow = rest.findIndex((b) => !WIDE.has(b.type));
  const lead = firstFlow === -1 ? rest : rest.slice(0, firstFlow).filter((b) => WIDE.has(b.type));
  const body = firstFlow === -1 ? [] : rest.slice(firstFlow);
  const flow = body.filter((b) => !WIDE.has(b.type));
  const coda = body.filter((b) => WIDE.has(b.type));
  const layout = ch.tone === "quiet" ? "quiet" : aside ? "split" : "column";

  return (
    <section id={ch.id} className={"wr-chapter is-" + layout} aria-labelledby={ch.id + "-h"} data-chapter={index}>
      <div className="wr-chapter-head">
        <p className="wr-slate">
          <span className="wr-num">{pad(index + 1)}</span>
          <span className="wr-of">/ {pad(total)}</span>
          <span className="wr-slate-rule" aria-hidden="true" />
          {ch.kicker && <span className="wr-slate-k">{ch.kicker}</span>}
        </p>
        <h2 id={ch.id + "-h"} className="wr-chapter-title">
          {ch.title}
        </h2>
        {ch.lede && <p className={"wr-lede" + (ch.draftHead ? " is-draft" : "")}>{ch.lede}</p>}
      </div>

      {lead.map((b, i) => (
        <Block key={"lead" + i} b={b} still={still} />
      ))}

      {(flow.length > 0 || aside) && (
        <div className="wr-body">
          <div className="wr-flow">
            {flow.map((b, i) => (
              <Block key={(b.id || b.type) + i} b={b} still={still} />
            ))}
          </div>
          {aside && (
            <div className="wr-aside">
              <Block b={aside} still={still} />
            </div>
          )}
        </div>
      )}

      {coda.map((b, i) => (
        <Block key={"coda" + i} b={b} still={still} />
      ))}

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
      <div ref={ref} className="wr-index" role="dialog" aria-modal="true" aria-labelledby="wr-index-h" tabIndex={-1} onClick={(e) => e.stopPropagation()}>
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

function Credits({ year }) {
  return (
    <dl className="wr-credits">
      {(year.credits || []).map((c) => (
        <div key={c.role} className="wr-credit">
          <dt>{c.role}</dt>
          {c.names.map((n) => (
            <dd key={n}>{n}</dd>
          ))}
        </div>
      ))}
    </dl>
  );
}

export default function Wrapped({ year }) {
  const still = usePrefersReducedMotion();
  const [current, setCurrent] = useState(-1);
  const [indexOpen, setIndexOpen] = useState(false);
  const [notes, setNotes] = useState(true);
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

  // "Completed" = the credits came into view once. No content in the event.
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
  const nodes = year.chapters.map((ch, i) => {
    let opener = null;
    if (ch.part && ch.part !== lastPart && year.acts?.[ch.part]) {
      opener = <ActOpener key={"act-" + ch.part} part={ch.part} act={year.acts[ch.part]} words={year.words} index={PART_ORDER.indexOf(ch.part)} still={still} />;
    }
    lastPart = ch.part;
    return (
      <React.Fragment key={ch.id}>
        {opener}
        <Chapter ch={ch} index={i} total={total} next={year.chapters[i + 1]} still={still} />
      </React.Fragment>
    );
  });

  return (
    <div className={"wr" + (still ? " is-still" : "") + (year.hasDrafts && !notes ? " notes-hidden" : "")}>
      <HashLink className="sn-skip" id="main">
        Skip to content
      </HashLink>
      <nav className="wr-bar" aria-label={`${year.year} year in review`}>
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
          <button type="button" className="wr-btn small" aria-haspopup="dialog" aria-expanded={indexOpen} onClick={() => setIndexOpen(true)}>
            Chapters
          </button>
        </span>
        <motion.span className="wr-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      </nav>
      <ChapterIndex open={indexOpen} onClose={() => setIndexOpen(false)} year={year} current={current} />

      {year.hasDrafts && (
        <div className="wr-review" role="note">
          <p>
            <b>Private review build.</b> Includes drafts from the private folder that aren’t approved for publication.
            Public builds never include them.
          </p>
          <button type="button" className="wr-review-toggle" aria-pressed={!notes} onClick={() => setNotes((n) => !n)}>
            {notes ? "Hide review notes" : "Show review notes"}
          </button>
        </div>
      )}

      <main id="main" className="wr-main">
        <Cover year={year} still={still} />
        {nodes}
        <section className="wr-closing" ref={closingRef} aria-labelledby="wr-closing-h">
          <h2 id="wr-closing-h" className="wr-closing-words">
            {year.words.map((w) => (
              <span key={w}>{w} </span>
            ))}
          </h2>
          <Credits year={year} />
          <ShareButton year={year} className="wr-btn solid" location="closing" />
          <ul className="wr-links center">
            {[
              ["Home", "/"],
              ["No Clean Version", "/poetry"],
              ["Between Commits", "/newsletter"],
            ].map(([label, to]) => (
              <li key={to}>
                <Link className="wr-link" to={to}>
                  <span>
                    {label} <span aria-hidden="true">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
