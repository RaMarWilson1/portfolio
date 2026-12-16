import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { draftCls } from "./core";

/* 9 · Written raw — technique: a reading light.
   A typographic index of everything he published this year. The title
   crossing the middle of the screen comes up to full ink; the rest stay
   quiet, so the list reads like being read aloud, one title at a time. */
function Row({ t, date, still }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const opacity = useTransform(p, [0.2, 0.42, 0.58, 0.8], [0.22, 1, 1, 0.22]);
  const x = useTransform(p, [0.2, 0.42, 0.58, 0.8], [0, 14, 14, 0]);
  return (
    <motion.li ref={ref} className="w2-idx-row" style={still ? undefined : { opacity }}>
      <motion.span className="w2-idx-t" style={still ? undefined : { x }}>
        {t}
      </motion.span>
      <span className="w2-idx-d">{date}</span>
    </motion.li>
  );
}

export default function Creativity({ c, still, drafts }) {
  return (
    <section className="w2-cre" data-scene="paper" id="written-raw" data-id="creativity" aria-labelledby="w2-cre-h">
      <div className="w2-wrap">
        <header className="w2-cre-head">
          <h2 id="w2-cre-h" className="w2-display">
            {c.title}
          </h2>
          <p className="w2-lede">{c.sub}</p>
          {c.growth && <p className={"w2-voice" + draftCls(drafts)}>{c.growth}</p>}
        </header>
        <div className="w2-cre-cols">
          <div>
            <h3 className="w2-idx-h">No Clean Version · poems</h3>
            <ol className="w2-idx">
              {c.poems.map((x) => (
                <Row key={x.title} t={x.title} date={x.date} still={still} />
              ))}
            </ol>
          </div>
          <div>
            <h3 className="w2-idx-h">Between Commits · 2026 issues</h3>
            <ol className="w2-idx small">
              {c.issues.map((x) => (
                <Row key={x.title} t={x.title} date={x.date} still={still} />
              ))}
            </ol>
          </div>
        </div>
        {c.excerpt && (
          <blockquote className={"w2-cre-ex" + draftCls(drafts)}>
            <p>“{c.excerpt.text}”</p>
            <footer>{c.excerpt.cite}</footer>
          </blockquote>
        )}
        <p className="w2-cre-links">
          {c.links.map((l) => (
            <Link key={l.to} className="w2-link" to={l.to}>
              {l.label} <span aria-hidden="true">→</span>
            </Link>
          ))}
        </p>
      </div>
    </section>
  );
}
