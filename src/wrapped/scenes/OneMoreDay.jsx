import React, { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 3 · One More Day — technique: the sky changes, the page doesn't move.
   The product's mark is a sunrise, so the field behind this section is a sky
   that turns from night to dawn as you read: a sticky gradient whose position
   follows scroll, with the content flowing normally over it (no pinning). The
   number counts up once, tied to scroll. Year-wide: no month is shown. */
export default function OneMoreDay({ d, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // Three phases, so neither end of the sky ever shows an edge: it fades in
  // as the section arrives, rises from night to dawn while you read, and
  // fades out just before the section's end reaches the bottom of the screen.
  const { scrollYProgress: enter } = useScroll({
    target: ref,
    offset: ["start end", "start 30%"],
  });
  const { scrollYProgress: rise } = useScroll({
    target: ref,
    offset: ["start 30%", "end 135%"],
  });
  const { scrollYProgress: leave } = useScroll({
    target: ref,
    offset: ["end 135%", "end 100%"],
  });
  const skyY = useTransform(rise, [0, 1], ["0%", "-58%"]);
  const skyO = useTransform([enter, leave], ([a, b]) => a * (1 - b));
  const plateY = useTransform(p, [0.25, 0.6], [80, 0]);
  const cnt = useTransform(p, [0.3, 0.55], [0, d.stat.value]);
  const [n, setN] = useState(still ? d.stat.value : 0);
  useMotionValueEvent(cnt, "change", (v) => setN(Math.round(v)));
  const pic = d.photo || d.shot;
  return (
    <section className={"w2-omd" + (still ? " still" : "")} data-scene="navy" id="one-more-day" data-id="omd" ref={ref} aria-labelledby="w2-omd-h">
      <div className="w2-omd-skywrap" aria-hidden="true">
        <motion.div className="w2-omd-sky" style={still ? undefined : { y: skyY, opacity: skyO }} />
      </div>
      <div className="w2-wrap w2-omd-grid">
        <div className="w2-omd-text">
          <h2 id="w2-omd-h" className="w2-display light">
            {d.name}.
          </h2>
          <p className="w2-omd-stat">
            <span className="w2-omd-n" aria-hidden="true">
              {still ? d.stat.value : n}
              {d.stat.suffix}
            </span>
            <span className="sr-only">
              {d.stat.value}
              {d.stat.suffix}{" "}
            </span>
            <span className="w2-omd-l">{d.stat.label}</span>
          </p>
          {d.lines?.length > 0 && (
            <div className={"w2-omd-lines" + draftCls(drafts)}>
              {d.date && <p className="w2-date light">{d.date}</p>}
              {d.lines.map((t, i) => (
                <p key={t} className={i ? "w2-voice on-dark" : "w2-omd-drop"}>
                  {t}
                </p>
              ))}
            </div>
          )}
        </div>
        <motion.figure className={"w2-omd-plate" + (d.photo ? " is-photo" : " is-shot") + draftCls(drafts, !!d.photo)} style={still ? undefined : { y: plateY }}>
          <Img im={pic} />
        </motion.figure>
      </div>
    </section>
  );
}
