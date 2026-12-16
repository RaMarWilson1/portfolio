import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { draftCls } from "./core";

/* 13 · Still becoming (Fail. Grow. Conquer.) — technique: one unbroken line.
   Not three stages: one line. It draws through the three words as you
   scroll, lighting each as it passes, and keeps going off the edge of the
   screen. Conquer isn’t arrival; the line doesn’t end. */
export default function Finale({ f, still, drafts, narrow }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const line = useTransform(p, [0.08, 0.72], [0, 1]);
  const w0 = useTransform(p, [0.1, 0.2], [0.25, 1]);
  const w1 = useTransform(p, [0.26, 0.36], [0.25, 1]);
  const w2 = useTransform(p, [0.42, 0.52], [0.25, 1]);
  const q0 = useTransform(p, [0.66, 0.76], [0, 1]);
  const q1 = useTransform(p, [0.78, 0.88], [0, 1]);
  const qo = [q0, q1];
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
          {f.lines?.length > 0 && (
            <motion.div className={"w2-fin-q" + draftCls(drafts)} style={S({ opacity: q0 })}>
              {f.lines.map((t, i) => (
                <motion.p key={t} style={S({ opacity: qo[i] })}>
                  {t}
                </motion.p>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
