import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 4 · Spring interlude — technique: counter-running type.
   A short photographic interlude before graduation. Two oversized bands of
   type run in opposite directions as you scroll past, like a fast break,
   framing a photograph. Normal flow, no pin. Renders only when the photo
   is available (it is private until approved). */
function Band({ text, dir, p, still, solid }) {
  const x = useTransform(p, [0, 1], dir > 0 ? ["-28%", "0%"] : ["0%", "-28%"]);
  const run = Array.from({ length: 6 }, () => text).join("  ·  ");
  return (
    <div className={"w2-band" + (solid ? " solid" : "")} aria-hidden="true">
      <motion.p style={still ? undefined : { x }}>{run}</motion.p>
    </div>
  );
}

export default function Court(props) {
  return props.c?.photo ? <CourtScene {...props} /> : null;
}

function CourtScene({ c, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  return (
    <section className="w2-court" data-scene="court" id="one-more-run" data-id="court" ref={ref} aria-labelledby="w2-court-h">
      <Band text={c.bands[0]} dir={-1} p={p} still={still} />
      <div className="w2-wrap w2-court-grid">
        <figure className={"w2-court-photo" + draftCls(drafts)}>
          <Img im={c.photo} sizes="(min-width: 900px) 56vw, 100vw" />
        </figure>
        <div className={"w2-court-text" + draftCls(drafts)}>
          <p className="w2-date light">{c.date}</p>
          <h2 id="w2-court-h" className="w2-court-h">
            {c.title}
          </h2>
          {c.line && <p className="w2-voice on-dark">{c.line}</p>}
        </div>
      </div>
      <Band text={c.bands[1]} dir={1} p={p} still={still} solid />
    </section>
  );
}
