import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { draftCls } from "./core";

/* 10 · Fail. Grow. Conquer. — technique: one unbroken line.
   Not three stages: one line. It draws through the three words as you
   scroll, lighting each as it passes, and keeps going off the edge of the
   screen. Conquer isn’t arrival; the line doesn’t end. */
export default function Finale({ f, still, drafts, narrow }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const line = useTransform(p, [0.08, 0.72], [0, 1]);
  const w0 = useTransform(p, [0.1, 0.2], [0.25, 1]);
  const w1 = useTransform(p, [0.26, 0.36], [0.25, 1]);
  const w2 = useTransform(p, [0.42, 0.52], [0.25, 1]);
  const q = useTransform(p, [0.66, 0.78], [0, 1]);
  const qY = useTransform(p, [0.66, 0.78], [24, 0]);
  const lg = useTransform(p, [0.8, 0.9], [0, 1]);
  const wo = [w0, w1, w2];
  const S = (s) => (still ? undefined : s);
  return (
    <section className={"w2-fin" + (still ? " still" : "")} data-scene="navy" id="fail-grow-conquer" data-id="finale" ref={ref} aria-labelledby="w2-fin-h">
      <div className="w2-fin-stage">
        <div className="w2-wrap w2-fin-inner">
          <h2 id="w2-fin-h" className="w2-fin-words">
            {f.words.map((w, i) => (
              <motion.span key={w} className={"wd" + i} style={S({ opacity: wo[i] })}>
                {w}{" "}
              </motion.span>
            ))}
          </h2>
          <motion.span className={"w2-fin-line" + (narrow ? " v" : "")} style={S(narrow ? { scaleY: line } : { scaleX: line })} aria-hidden="true" />
          <motion.blockquote className={"w2-fin-q" + draftCls(drafts, !!f.conquer)} style={S({ opacity: q, y: qY })}>
            <p>{f.conquer || f.line}</p>
            {!f.conquer && <footer>{f.cite}</footer>}
          </motion.blockquote>
          {f.legacy && (
            <motion.p className={"w2-fin-legacy" + draftCls(drafts)} style={S({ opacity: lg })}>
              {f.legacy}
            </motion.p>
          )}
        </div>
      </div>
    </section>
  );
}
