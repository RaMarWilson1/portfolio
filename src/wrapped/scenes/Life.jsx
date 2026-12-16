import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 10 · Everything in between — technique: the spread assembles itself.
   Photographs from the year arrive from scattered, oversized, tilted positions and settle into
   one composed spread as you scroll, like favourite prints laid out on a
   table; each one-word caption lands once its picture is down. Short pin.
   Renders only with approved photographs confirmed as 2026. */
const START = [
  { x: "-38vw", y: "22vh", r: -14, s: 1.25 },
  { x: "40vw", y: "-18vh", r: 12, s: 1.3 },
  { x: "8vw", y: "60vh", r: -8, s: 1.2 },
];

function Photo({ ph, i, p, still, drafts }) {
  const st = START[i % START.length];
  const a = 0.04 + i * 0.12;
  const b = a + 0.36;
  const x = useTransform(p, [a, b], [st.x, "0vw"]);
  const y = useTransform(p, [a, b], [st.y, "0vh"]);
  const rotate = useTransform(p, [a, b], [st.r, [-3, 2.5, -1.5][i % 3]]);
  const scale = useTransform(p, [a, b], [st.s, 1]);
  const opacity = useTransform(p, [a, a + 0.12], [0, 1]);
  const lab = useTransform(p, [b, b + 0.08], [0, 1]);
  return (
    <motion.figure className={"w2-life-ph p" + i + draftCls(drafts)} style={still ? { rotate: [-3, 2.5, -1.5][i % 3] } : { x, y, rotate, scale, opacity }}>
      <Img im={ph} />
      <motion.figcaption style={still ? undefined : { opacity: lab }}>{ph.label}</motion.figcaption>
    </motion.figure>
  );
}

export default function Life(props) {
  return props.l?.photos?.length ? <LifeScene {...props} /> : null;
}

function LifeScene({ l, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  return (
    <section className={"w2-life" + (still ? " still" : "")} id="everything-in-between" data-scene="court" data-id="life" ref={ref} aria-labelledby="w2-life-h">
      <div className="w2-life-stage">
        <h2 id="w2-life-h" className={"w2-life-h" + draftCls(drafts)}>
          {l.title}
        </h2>
        <div className="w2-life-table">
          {l.photos.map((ph, i) => (
            <Photo key={ph.src} ph={ph} i={i} p={p} still={still} drafts={drafts} />
          ))}
        </div>
      </div>
    </section>
  );
}
