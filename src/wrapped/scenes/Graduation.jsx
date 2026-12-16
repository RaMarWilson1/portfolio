import React, { useRef } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 4 · Graduation — technique: the words become a window (the approved benchmark).
   "Class of 2026" is a mask over the photograph; scrolling scales the letters
   until the photograph fills the screen, then the headline lands. */
export default function Graduation({ g, still, drafts }) {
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
      <section className={"w2-grad" + (still ? " still" : "")} data-scene="navy" id="class-of-2026" data-id="graduation" ref={ref} aria-labelledby="w2-grad-h">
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
                    <text x="500" y="318" textAnchor="middle" className="w2-mask-t">
                      {g.mask[0]}
                    </text>
                    <text x="500" y="470" textAnchor="middle" className="w2-mask-t">
                      {g.mask[1]}
                    </text>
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
          <motion.div className={"w2-grad-full" + draftCls(drafts, !!photo)} style={still ? undefined : { opacity: full }}>
            {photo ? <Img im={photo} /> : <div className="w2-grad-fill" />}
            <div className="w2-grad-shade" aria-hidden="true" />
          </motion.div>
          <motion.div className="w2-grad-head" style={still ? undefined : { opacity: head, y: headY }}>
            <p className="w2-date light">{g.date}</p>
            <h2 id="w2-grad-h" className="w2-display light">
              {g.headline}
            </h2>
            <p className="w2-grad-place">{g.place}</p>
          </motion.div>
        </div>
      </section>
      {(g.portrait || g.line) && (
        <section className="w2-after" data-scene="paper" data-id="graduation-after">
          <div className="w2-wrap w2-after-grid">
            {g.line && <p className={"w2-voice big" + draftCls(drafts)}>{g.line}</p>}
            {g.portrait && (
              <figure className={"w2-after-photo" + draftCls(drafts)}>
                <Img im={g.portrait} />
              </figure>
            )}
          </div>
        </section>
      )}
    </>
  );
}
