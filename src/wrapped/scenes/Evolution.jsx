import React, { useRef } from "react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 7 · BookBetter → Bontro — technique: one product wipes over the other.
   The March 2026 screens fill most of the stage. The old name is struck
   through, then Bontro wipes across the screens from the right edge, the way
   a release replaces a build. Words and screens share one pinned frame. */
export default function Evolution({ e, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const hasBefore = (e.before || []).length > 0;
  // In, then out once Bontro has replaced them (on phones the new screen is shorter than the old pair).
  const inO = useTransform(p, [0, 0.14, 0.7, 0.8], [0, 1, 1, 0]);
  const inS = useTransform(p, [0, 0.3], [1.14, 1]);
  const phoneY = useTransform(p, [0.04, 0.3], ["30%", "0%"]);
  const strike = useTransform(p, [0.3, 0.44], [0, 1]);
  const fromO = useTransform(p, [0.44, 0.58], [1, 0.3]);
  const wipe = useTransform(p, hasBefore ? [0.46, 0.72] : [0, 0.01], [100, 0]);
  const clipPath = useMotionTemplate`inset(0 0 0 ${wipe}%)`;
  const edgeX = useTransform(wipe, (v) => `${v}%`);
  const edgeO = useTransform(wipe, [0, 4, 96, 100], [0, 1, 1, 0]);
  const toO = useTransform(p, [0.56, 0.7], [0, 1]);
  const toY = useTransform(p, [0.56, 0.7], [30, 0]);
  const fO = useTransform(p, [0.76, 0.9], [0, 1]);
  const fY = useTransform(p, [0.76, 0.9], [60, 0]);
  const [wide, tall] = [e.before?.find((f) => f.width >= f.height), e.before?.find((f) => f.height > f.width)];
  const S = (s) => (still ? undefined : s);

  return (
    <>
      <section className={"w2-evo" + (still ? " still" : "") + (hasBefore ? "" : " no-before")} data-scene="navy" id="bookbetter-to-bontro" data-id="evolution" ref={ref} aria-labelledby="w2-evo-h">
        <div className="w2-evo-stage">
          <div className="w2-evo-words">
            <h2 id="w2-evo-h" className="sr-only">
              {e.from} became {e.to}
            </h2>
            {e.origin && <p className={"w2-date light" + draftCls(drafts)}>{e.origin}</p>}
            <motion.p className="w2-evo-from" style={S({ opacity: fromO })} aria-hidden="true">
              {e.from}
              <motion.span className="w2-strike" style={still ? { scaleX: 1 } : { scaleX: strike }} />
            </motion.p>
            <motion.p className="w2-evo-to" style={S({ opacity: toO, y: toY })} aria-hidden="true">
              {e.to}
            </motion.p>
          </div>
          <div className="w2-evo-screens">
            {hasBefore && (
              <motion.div className={"w2-evo-before" + draftCls(drafts)} style={S({ opacity: inO, scale: inS })}>
                {wide && (
                  <figure className="w2-screen wide">
                    <Img im={wide} />
                    <figcaption className="w2-stamp">
                      {wide.date} · {wide.label}
                    </figcaption>
                  </figure>
                )}
                {tall && (
                  <motion.figure className="w2-screen tall" style={S({ y: phoneY })}>
                    <Img im={tall} />
                  </motion.figure>
                )}
              </motion.div>
            )}
            <motion.figure className="w2-screen after" style={S({ clipPath })}>
              <Img im={e.after} />
              <figcaption className="w2-stamp">
                {e.after.date} · {e.after.label}
              </figcaption>
            </motion.figure>
            {hasBefore && !still && <motion.span className="w2-wipe-edge" style={{ left: edgeX, opacity: edgeO }} aria-hidden="true" />}
            {e.founder && (
              <motion.figure className={"w2-screen founder" + draftCls(drafts)} style={S({ opacity: fO, y: fY })}>
                <Img im={e.founder} />
              </motion.figure>
            )}
          </div>
        </div>
      </section>
      <section className="w2-evo-out" data-scene="navy" data-id="evolution-after">
        <div className="w2-wrap w2-evo-out-grid">
          <p className="w2-evo-line">{e.line}</p>
          {e.basement && <p className={"w2-voice on-dark" + draftCls(drafts)}>{e.basement}</p>}
          <blockquote className="w2-evo-q">
            <p>“{e.detail}”</p>
            <footer>
              {e.links.map((l) => (
                <a key={l.href} className="w2-link light" href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </footer>
          </blockquote>
        </div>
      </section>
    </>
  );
}
