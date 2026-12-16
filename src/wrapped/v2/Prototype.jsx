import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { usePrefersReducedMotion } from "../../lib/useReducedMotion";
import "../../portfolio/portfolio.css";
import "./prototype.css";

// Wrapped v2 — prototype of the opening and first transitions.
// Native scroll drives everything (scrubbed and reversible). Each moment owns a
// flat colour field; the page background follows the moment in view.
// With reduced motion, every section renders its finished composition.

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/* ── scene backdrop: one fixed field whose colour follows the section in view ── */
function useScene() {
  const [scene, setScene] = useState("navy");
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setScene(e.target.dataset.scene)),
      { rootMargin: "-50% 0px -50% 0px" }
    );
    document.querySelectorAll("[data-scene]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return scene;
}

/* ── archival items (prints + index cards) ── */
function Item({ it }) {
  if (it.kind === "text") {
    return (
      <figure className="w2-card">
        <p className="w2-card-l">{it.label}</p>
        <p className="w2-card-t">{it.text}</p>
        <figcaption className="w2-stamp">{it.date}</figcaption>
      </figure>
    );
  }
  return (
    <figure className="w2-print">
      <img src={it.src} alt={it.alt} width={it.width} height={it.height} loading="lazy" decoding="async" />
      <figcaption className="w2-stamp">
        {it.date} · {it.label}
      </figcaption>
    </figure>
  );
}

/* ── 1. Opening: the year opens like a pair of doors ── */
function Opening({ o, still }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const lx = useTransform(p, [0, 0.55], ["0vw", "-58vw"]);
  const rx = useTransform(p, [0, 0.55], ["0vw", "58vw"]);
  const lr = useTransform(p, [0, 0.55], [0, -42]);
  const rr = useTransform(p, [0, 0.55], [0, 42]);
  const ys = useTransform(p, [0, 0.55], [1, 1.18]);
  const wo = useTransform(p, [0.2, 0.48], [0, 1]);
  const wz = useTransform(p, [0.2, 0.6], [-420, 0]);
  const to = useTransform(p, [0.5, 0.68], [0, 1]);
  const cue = useTransform(p, [0, 0.06], [1, 0]);
  const S = (style) => (still ? undefined : style);
  return (
    <section className={"w2-open" + (still ? " still" : "")} data-scene="navy" ref={ref}>
      <div className="w2-open-stage">
        <h1 className="sr-only">
          2026. {o.words.join(" ")} {o.theme}
        </h1>
        <p className="w2-open-k" aria-hidden="true">
          {o.byline} · A year in review
        </p>
        <div className="w2-year w2-persp" aria-hidden="true">
          <motion.span className="w2-y l" style={S({ x: lx, rotateY: lr, scale: ys })}>
            {o.year[0]}
          </motion.span>
          <motion.span className="w2-y r" style={S({ x: rx, rotateY: rr, scale: ys })}>
            {o.year[1]}
          </motion.span>
        </div>
        <div className="w2-open-center w2-persp" aria-hidden="true">
          <motion.p className="w2-open-words" style={S({ opacity: wo, z: wz })}>
            {o.words.map((w, i) => (
              <span key={w} className={"w" + i}>
                {w}
              </span>
            ))}
          </motion.p>
          <motion.p className="w2-open-theme" style={S({ opacity: to })}>
            {o.theme}
          </motion.p>
          <motion.p className="w2-open-asof" style={S({ opacity: to })}>
            {o.asOf}
          </motion.p>
        </div>
        <motion.p className="w2-cue" style={S({ opacity: cue })} aria-hidden="true">
          Scroll
        </motion.p>
      </div>
    </section>
  );
}

/* ── 2. The last semester: paper field, archive at different depths ── */
function Beginning({ b, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const speeds = [-60, 40, -110, 70];
  const ys = [useTransform(p, [0, 1], [0, speeds[0]]), useTransform(p, [0, 1], [0, speeds[1]]), useTransform(p, [0, 1], [0, speeds[2]]), useTransform(p, [0, 1], [0, speeds[3]])];
  return (
    <section className="w2-begin" data-scene="paper" ref={ref}>
      <div className="w2-wrap w2-begin-grid">
        <div className="w2-begin-text">
          <p className="w2-date">Spring 2026</p>
          <h2 className="w2-display">{b.title}</h2>
          <p className="w2-lede">{b.sub}</p>
          {b.line && (
            <p className={"w2-voice" + (drafts ? " is-draft" : "")}>
              {b.line}
              {drafts && b.lineNote && <span className="w2-note">{b.lineNote}</span>}
            </p>
          )}
        </div>
        <ul className="w2-desk" aria-label="From the archive">
          {b.items.map((it, i) => (
            <motion.li key={i} className={"w2-desk-i i" + i + " is-" + it.kind} style={still ? undefined : { y: ys[i % ys.length] }}>
              <Item it={it} />
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── 3. Graduation: the words become a window, then the photograph ── */
function Graduation({ g, still, drafts }) {
  const ref = useRef(null);
  const gRef = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const ts = useTransform(p, [0.05, 0.62], [1, 26]);
  const ps = useTransform(p, [0, 0.7], [1.22, 1]);
  const full = useTransform(p, [0.42, 0.66], [0, 1]);
  const head = useTransform(p, [0.66, 0.84], [0, 1]);
  const headY = useTransform(p, [0.66, 0.84], [40, 0]);
  useMotionValueEvent(ts, "change", (v) => gRef.current?.setAttribute("transform", `translate(500 330) scale(${v}) translate(-500 -330)`));
  const photo = g.photo;
  return (
    <>
      <section className={"w2-grad" + (still ? " still" : "")} data-scene="navy" ref={ref} aria-labelledby="w2-grad-h">
        <div className="w2-grad-stage">
          {!still && (
            <svg className="w2-grad-mask" viewBox="0 0 1000 660" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id="w2gg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#F2B85C" />
                  <stop offset="1" stopColor="#F2765C" />
                </linearGradient>
                <mask id="w2gm" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="660">
                  <rect width="1000" height="660" fill="black" />
                  <g ref={gRef}>
                    <text x="500" y="318" textAnchor="middle" className="w2-mask-t">{g.mask[0]}</text>
                    <text x="500" y="470" textAnchor="middle" className="w2-mask-t">{g.mask[1]}</text>
                  </g>
                </mask>
              </defs>
              <g mask="url(#w2gm)">
                {photo ? (
                  <motion.image href={photo.src} width="1000" height="1500" x="0" y="-420" preserveAspectRatio="xMidYMid slice" style={{ scale: ps, transformOrigin: "50% 50%" }} />
                ) : (
                  <rect width="1000" height="660" fill="url(#w2gg)" />
                )}
              </g>
            </svg>
          )}
          <motion.div className="w2-grad-full" style={still ? undefined : { opacity: full }}>
            {photo ? <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" /> : <div className="w2-grad-fill" />}
            <div className="w2-grad-shade" aria-hidden="true" />
          </motion.div>
          <motion.div className="w2-grad-head" style={still ? undefined : { opacity: head, y: headY }}>
            <p className="w2-date light">{g.date || "Class of 2026"}</p>
            <h2 id="w2-grad-h" className="w2-display light">
              {g.headline}
            </h2>
            <p className="w2-grad-place">{g.place}</p>
          </motion.div>
        </div>
      </section>
      {(g.portrait || g.line) && (
        <section className="w2-after" data-scene="paper">
          <div className="w2-wrap w2-after-grid">
            {g.line && (
              <p className={"w2-voice big" + (drafts ? " is-draft" : "")}>
                {g.line}
                {drafts && g.note && <span className="w2-note">{g.note}</span>}
              </p>
            )}
            {g.portrait && (
              <figure className="w2-after-photo">
                <img src={g.portrait.src} alt={g.portrait.alt} width={g.portrait.width} height={g.portrait.height} loading="lazy" decoding="async" />
              </figure>
            )}
          </div>
        </section>
      )}
    </>
  );
}

/* ── 4. BookBetter → Bontro: the name changes; the screens stack back in time ── */
function Frame({ f, i, n, p, still }) {
  const step = 0.7 / n;
  const a = 0.08 + i * step;
  const y = useTransform(p, [a, a + step * 0.7], ["80vh", "0vh"]);
  const recede = useTransform(p, [a + step, 0.95], [0, Math.max(0, n - 1 - i)]);
  const z = useTransform(recede, (v) => v * -170);
  const rx = useTransform(recede, (v) => v * 9);
  const op = useTransform(recede, (v) => 1 - v * 0.28);
  return (
    <motion.figure className={"w2-frame" + (f.height > f.width ? " tall" : "")} style={still ? undefined : { y: i === 0 ? 0 : y, z, rotateX: rx, opacity: op }}>
      <img src={f.src} alt={f.alt} width={f.width} height={f.height} loading="lazy" decoding="async" />
      <figcaption className="w2-stamp">
        {f.date} · {f.label}
      </figcaption>
    </motion.figure>
  );
}

function Evolution({ e, still }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const strike = useTransform(p, [0.42, 0.58], [0, 1]);
  const fromO = useTransform(p, [0.55, 0.68], [1, 0.28]);
  const toO = useTransform(p, [0.58, 0.74], [0, 1]);
  const toY = useTransform(p, [0.58, 0.74], [40, 0]);
  const frames = e.frames || [];
  return (
    <section className={"w2-evo" + (still ? " still" : "")} data-scene="navy" ref={ref} aria-labelledby="w2-evo-h">
      <div className="w2-evo-stage w2-wrap">
        <div className="w2-evo-words">
          <h2 id="w2-evo-h" className="sr-only">
            {e.from} became {e.to}
          </h2>
          {e.origin && <p className="w2-date light">{e.origin}</p>}
          <motion.p className="w2-evo-from" style={still ? undefined : { opacity: fromO }} aria-hidden="true">
            {e.from}
            <motion.span className="w2-strike" style={still ? { scaleX: 1 } : { scaleX: strike }} />
          </motion.p>
          <motion.p className="w2-evo-to" style={still ? undefined : { opacity: toO, y: toY }} aria-hidden="true">
            {e.to}
          </motion.p>
          <p className="w2-evo-line">{e.line}</p>
        </div>
        <div className="w2-evo-frames w2-persp">
          {frames.map((f, i) => (
            <Frame key={f.src} f={f} i={i} n={frames.length} p={p} still={still} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── 5. Milestone: six rejections, then the field turns gold ── */
function Count({ value, p, range }) {
  const v = useTransform(p, range, [0, value]);
  const [n, setN] = useState(0);
  useMotionValueEvent(v, "change", (x) => setN(Math.round(x)));
  return <>{n}</>;
}

function Milestone({ m, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const a = m.appStore;
  const gold = useTransform(p, [0.5, 0.58], [0, 1]);
  const appr = useTransform(p, [0.55, 0.68], [0, 1]);
  const apprS = useTransform(p, [0.55, 0.68], [0.7, 1]);
  const react = useTransform(p, [0.7, 0.8], [0, 1]);
  const nxt = useTransform(p, [0.84, 0.94], [0, 1]);
  const rejO = useTransform(p, [0.52, 0.6], [1, 0]);
  const [n, setN] = useState(still ? a?.rejections || 0 : 0);
  const cnt = useTransform(p, [0.06, 0.46], [0, a?.rejections || 0]);
  useMotionValueEvent(cnt, "change", (x) => setN(Math.round(clamp01(x / (a?.rejections || 1)) * (a?.rejections || 0))));

  if (!a) {
    return (
      <section className="w2-facts" data-scene="coral" ref={ref}>
        <div className="w2-wrap w2-facts-row">
          {m.facts.map((f) => (
            <p key={f.label} className="w2-fact">
              <span className="w2-fact-n">
                {still ? f.value : <Count value={f.value} p={p} range={[0, 0.5]} />}
                {f.suffix}
              </span>
              <span className="w2-fact-l">{f.label}</span>
            </p>
          ))}
        </div>
      </section>
    );
  }
  return (
    <section className={"w2-ms" + (still ? " still" : "")} data-scene="coral" ref={ref} aria-labelledby="w2-ms-h">
      <div className="w2-ms-stage">
        <motion.div className="w2-ms-gold" style={still ? { opacity: 1 } : { opacity: gold }} aria-hidden="true" />
        <motion.div className="w2-ms-rej" style={still ? undefined : { opacity: rejO }}>
          <p className="w2-ms-n" aria-hidden="true">{still ? a.rejections : n}</p>
          <h2 id="w2-ms-h" className="w2-ms-l">
            App Store rejections<span className="sr-only">: {a.rejections}, then approved.</span>
          </h2>
          <ol className="w2-ms-marks" aria-hidden="true">
            {Array.from({ length: a.rejections }, (_, i) => (
              <li key={i} className={still || i < n ? "on" : undefined}>
                Rejected
              </li>
            ))}
          </ol>
        </motion.div>
        <motion.div className="w2-ms-approved" style={still ? undefined : { opacity: appr, scale: apprS }}>
          <p className="w2-ms-big">{a.approved}</p>
          <motion.p className="w2-voice light" style={still ? undefined : { opacity: react }}>
            {a.reaction}
          </motion.p>
          <motion.p className="w2-ms-next" style={still ? undefined : { opacity: nxt }}>
            {a.next}
          </motion.p>
          {drafts && a.note && <p className="w2-note on-gold">{a.note}</p>}
        </motion.div>
      </div>
    </section>
  );
}

export default function Prototype({ story }) {
  const still = usePrefersReducedMotion();
  const scene = useScene();
  const { scrollYProgress } = useScroll();
  return (
    <div className={"w2 scene-" + scene + (still ? " is-still" : "")}>
      <div className="w2-backdrop" aria-hidden="true" />
      <a className="sn-skip" href="#w2-main">
        Skip to content
      </a>
      <header className="w2-bar">
        <Link to="/" className="w2-home">
          <span aria-hidden="true">←</span> Ra’Mar Wilson
        </Link>
        <span className="w2-bar-t" aria-hidden="true">
          2026
        </span>
        <motion.span className="w2-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      </header>
      {story.hasDrafts && <p className="w2-proto-flag">Prototype · private review build · drafts not approved for publication</p>}
      <main id="w2-main">
        <Opening o={story.opening} still={still} />
        <Beginning b={story.beginning} still={still} drafts={story.hasDrafts} />
        <Graduation g={story.graduation} still={still} drafts={story.hasDrafts} />
        <Evolution e={story.evolution} still={still} />
        <Milestone m={story.milestones} still={still} drafts={story.hasDrafts} />
        <section className="w2-end" data-scene="paper">
          <p>The prototype ends here. Life outside work, One More Day, creativity, the philosophy and the letter follow once the direction is approved.</p>
        </section>
      </main>
    </div>
  );
}
