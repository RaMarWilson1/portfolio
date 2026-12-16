import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 6 · Remember to live — technique: the spread assembles itself.
   Photographs arrive from scattered, oversized, tilted positions and settle
   into one composed spread as you scroll, like prints being laid out on a
   table; each word lands once its picture is down. Short pin. Then the people
   who keep him steady, in his words, in normal flow. */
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

export default function Life({ l, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const photos = l.photos || [];
  const has = photos.length > 0;
  return (
    <>
      {has && (
        <section className={"w2-life" + (still ? " still" : "")} id="remember-to-live" data-scene="paper" data-id="life" ref={ref} aria-labelledby="w2-life-h">
          <div className="w2-life-stage">
            <h2 id="w2-life-h" className="w2-display w2-life-h">
              {l.title}
            </h2>
            <div className="w2-life-table">
              {photos.map((ph, i) => (
                <Photo key={ph.src} ph={ph} i={i} p={p} still={still} drafts={drafts} />
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="w2-life-words" data-scene="paper" id={has ? undefined : "remember-to-live"} data-id={has ? "life-words" : "life"} aria-labelledby={has ? undefined : "w2-life-h"}>
        <div className="w2-wrap">
          {!has && (
            <h2 id="w2-life-h" className="w2-display">
              {l.title}
            </h2>
          )}
          {l.lines?.length > 0 && (
            <div className="w2-life-lines">
              {l.lines.map((t) => (
                <p key={t} className={"w2-voice big" + draftCls(drafts)}>
                  {t}
                </p>
              ))}
            </div>
          )}
          <blockquote className={"w2-life-q" + (has ? "" : " solo")}>
            <p>“{l.quote}”</p>
            <footer>
              {l.cite} ·{" "}
              <Link className="w2-link" to={l.to}>
                My photography <span aria-hidden="true">→</span>
              </Link>
            </footer>
          </blockquote>
        </div>
      </section>
    </>
  );
}
