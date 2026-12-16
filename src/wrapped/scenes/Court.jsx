import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 5 · On the court — technique: counter-running type.
   Two oversized bands of outlined type run in opposite directions as you
   scroll past, like a fast break, framing the quote and the tool he built for
   his runs. Normal flow, no pin. */
function Band({ text, dir, p, still, solid }) {
  const x = useTransform(p, [0, 1], dir > 0 ? ["-28%", "0%"] : ["0%", "-28%"]);
  const run = Array.from({ length: 6 }, () => text).join("  ·  ");
  return (
    <div className={"w2-band" + (solid ? " solid" : "")} aria-hidden="true">
      <motion.p style={still ? undefined : { x }}>{run}</motion.p>
    </div>
  );
}

export default function Court({ c, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return (
    <section className="w2-court" data-scene="court" id="on-the-court" data-id="court" ref={ref} aria-labelledby="w2-court-h">
      <h2 id="w2-court-h" className="sr-only">
        On the court
      </h2>
      <Band text={c.bands[0]} dir={-1} p={p} still={still} />
      <div className="w2-wrap w2-court-grid">
        <blockquote className="w2-court-q">
          <p>“{c.quote}”</p>
          <footer>{c.cite}</footer>
          {c.champion && <p className={"w2-court-champ" + draftCls(drafts)}>{c.champion}</p>}
        </blockquote>
        <figure className="w2-court-shot">
          <Img im={c.shot} />
          <figcaption>
            <a className="w2-link light" href={c.href} target="_blank" rel="noopener noreferrer">
              OpenRuns <span aria-hidden="true">↗</span>
            </a>
          </figcaption>
        </figure>
      </div>
      <Band text={c.champion ? c.champion.replace(/\.$/, "") : c.bands[1]} dir={1} p={p} still={still} solid />
    </section>
  );
}
