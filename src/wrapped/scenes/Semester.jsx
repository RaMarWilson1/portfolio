import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useMotionTemplate } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 2 · The last semester — technique: an archive register.
   A dated ledger of what Ra’Mar actually made and published that spring, set
   like a logbook. Each entry is "printed" in from the top as it reaches you,
   and the one photograph develops (from flat grey to full colour). The title
   column stays put beside it on wide screens. */
function Entry({ e, still }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 95%", "start 45%"] });
  const clip = useTransform(p, [0, 0.7], [100, 0]);
  const clipPath = useMotionTemplate`inset(0 0 ${clip}% 0)`;
  const dev = useTransform(p, [0.3, 1], [1, 0]);
  const filter = useMotionTemplate`grayscale(${dev}) contrast(${useTransform(dev, (v) => 1 - v * 0.35)}) brightness(${useTransform(dev, (v) => 1 + v * 0.12)})`;
  const title = e.href ? (
    <a href={e.href} target="_blank" rel="noopener noreferrer">
      {e.title}
    </a>
  ) : e.to ? (
    <Link to={e.to}>{e.title}</Link>
  ) : (
    e.title
  );
  return (
    <li className={"w2-entry is-" + (e.kind || "item")} ref={ref}>
      <p className="w2-entry-date">{e.date}</p>
      <motion.div className="w2-entry-body" style={still ? undefined : { clipPath }}>
        <p className="w2-entry-src">{e.source}</p>
        <p className="w2-entry-t">{title}</p>
        {e.text && <p className="w2-entry-x">{e.text}</p>}
      </motion.div>
      {e.image && (
        <figure className="w2-entry-plate">
          <motion.div style={still ? undefined : { filter }}>
            <Img im={e.image} />
          </motion.div>
        </figure>
      )}
    </li>
  );
}

export default function Semester({ s, still, drafts }) {
  return (
    <section className="w2-sem" data-scene="paper" id="last-semester" data-id="semester" aria-labelledby="w2-sem-h">
      <div className="w2-wrap w2-sem-grid">
        <header className="w2-sem-head">
          <p className="w2-date">{s.date}</p>
          <h2 id="w2-sem-h" className="w2-display">
            {s.title}
          </h2>
          <p className="w2-lede">{s.sub}</p>
          {s.line && <p className={"w2-voice" + draftCls(drafts)}>{s.line}</p>}
        </header>
        <ol className="w2-ledger" aria-label="From the archive">
          {s.entries.map((e) => (
            <Entry key={e.id} e={e} still={still} />
          ))}
        </ol>
      </div>
    </section>
  );
}
