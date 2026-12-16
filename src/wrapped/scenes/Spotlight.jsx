import React, { useRef } from "react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { draftCls } from "./core";

/* 12 · Spotlight — technique: the light comes up.
   A dark stage with one number in it. As you scroll, a light opens on the
   number and warms it to gold, then the words arrive. Nothing else on
   screen. All content (and the anchor) comes from the private overlay;
   renders nothing without it. */
export default function Spotlight(props) {
  return props.c ? <SpotlightScene {...props} /> : null;
}

function SpotlightScene({ c, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const r = useTransform(p, [0.05, 0.5], [0, 75]);
  const glow = useMotionTemplate`radial-gradient(circle at 50% 44%, rgba(242,184,92,.34) 0, rgba(242,184,92,.12) calc(${r}vmax * .45), rgba(7,10,24,0) ${r}vmax)`;
  const lit = useTransform(p, [0.18, 0.48], [0, 1]);
  const labO = useTransform(p, [0.5, 0.62], [0, 1]);
  const l1 = useTransform(p, [0.64, 0.74], [0, 1]);
  const l2 = useTransform(p, [0.76, 0.86], [0, 1]);
  const lo = [l1, l2];
  const S = (s) => (still ? undefined : s);
  return (
    <section className={"w2-cust" + (still ? " still" : "")} data-scene="navy" id={c.anchor} data-id="spotlight" ref={ref} aria-labelledby="w2-cust-h">
      <div className="w2-cust-stage">
        <motion.div className="w2-cust-light" style={still ? { opacity: 1 } : { background: glow }} aria-hidden="true" />
        <div className={"w2-cust-inner" + draftCls(drafts)}>
          <p className="w2-cust-n" aria-hidden="true">
            <span className="dim">{c.value}</span>
            <motion.span className="lit" style={still ? { opacity: 1 } : { opacity: lit }}>
              {c.value}
            </motion.span>
          </p>
          <motion.h2 id="w2-cust-h" className="w2-cust-l" style={S({ opacity: labO })}>
            <span className="sr-only">{c.value} · </span>
            {c.label}
          </motion.h2>
          {(c.lines || []).map((t, i) => (
            <motion.p key={t} className="w2-voice on-dark" style={S({ opacity: lo[i] })}>
              {t}
            </motion.p>
          ))}
          <p className="w2-date light w2-cust-d">{c.date}</p>
        </div>
      </div>
    </section>
  );
}
