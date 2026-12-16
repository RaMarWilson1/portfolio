import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/* 1 · Opening — technique: the frame opens.
   The year is the composition. As you scroll, "20" and "26" part along the
   long axis of the screen (sideways on desktop, up and down on a phone) but
   never leave: they dim and settle as bookends, and Fail. Grow. Conquer. grows
   out of the gap between them, one word at a time. Same frame, start to end. */
export default function Opening({ o, still, narrow }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const unit = narrow ? "svh" : "vw";
  const dist = narrow ? 31 : 32;
  const a = useTransform(p, [0, 0.5], [`0${unit}`, `-${dist}${unit}`]);
  const b = useTransform(p, [0, 0.5], [`0${unit}`, `${dist}${unit}`]);
  const tilt = useTransform(p, [0, 0.5], [0, narrow ? 0 : 18]);
  const tiltB = useTransform(tilt, (v) => -v);
  const halfS = useTransform(p, [0, 0.5], [1, 0.86]);
  const halfO = useTransform(p, [0.12, 0.5], [1, 0.14]);
  // Words grow out of the gap, one at a time.
  const o0 = useTransform(p, [0.14, 0.3], [0, 1]);
  const o1 = useTransform(p, [0.24, 0.4], [0, 1]);
  const o2 = useTransform(p, [0.34, 0.5], [0, 1]);
  const s0 = useTransform(p, [0.14, 0.3], [0.78, 1]);
  const s1 = useTransform(p, [0.24, 0.4], [0.78, 1]);
  const s2 = useTransform(p, [0.34, 0.5], [0.78, 1]);
  const wo = [o0, o1, o2];
  const ws = [s0, s1, s2];
  const theme = useTransform(p, [0.58, 0.72], [0, 1]);
  const themeY = useTransform(p, [0.58, 0.72], [18, 0]);
  const cue = useTransform(p, [0, 0.05], [1, 0]);
  const S = (style) => (still ? undefined : style);
  const axis = narrow ? "y" : "x";

  return (
    <section className={"w2-open" + (still ? " still" : "")} data-scene="navy" id="the-year" data-id="opening" ref={ref}>
      <div className="w2-open-stage">
        <h1 className="sr-only">
          2026. {o.words.join(" ")} {o.theme}
        </h1>
        <p className="w2-open-k" aria-hidden="true">
          {o.byline} · A year in review
        </p>
        <div className={"w2-year w2-persp" + (narrow ? " v" : "")} aria-hidden="true">
          <motion.span className="w2-y a" style={S({ [axis]: a, rotateY: tilt, scale: halfS, opacity: halfO })}>
            {o.year[0]}
          </motion.span>
          <motion.span className="w2-y b" style={S({ [axis]: b, rotateY: tiltB, scale: halfS, opacity: halfO })}>
            {o.year[1]}
          </motion.span>
        </div>
        <div className="w2-open-center" aria-hidden="true">
          <p className="w2-open-words">
            {o.words.map((word, i) => (
              <motion.span key={word} className={"wd" + i} style={S({ opacity: wo[i], scale: ws[i] })}>
                {word}
              </motion.span>
            ))}
          </p>
          <motion.div style={S({ opacity: theme, y: themeY })}>
            <p className="w2-open-theme">{o.theme}</p>
            {o.asOf && <p className="w2-open-asof">{o.asOf}</p>}
          </motion.div>
        </div>
        <motion.p className="w2-cue" style={S({ opacity: cue })} aria-hidden="true">
          Scroll
        </motion.p>
      </div>
    </section>
  );
}
