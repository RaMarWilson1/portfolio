import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 11 · December — technique: the calendar rolls.
   One pinned frame. The month column rolls forward through the months it
   took and stops on the last one; then the name and the line land. All
   content comes from the private overlay; renders nothing without it. */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Launch(props) {
  return props.l ? <LaunchScene {...props} /> : null;
}

function LaunchScene({ l, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const months = MONTHS.slice(MONTHS.indexOf(l.from), MONTHS.indexOf(l.to) + 1);
  const last = months.length - 1;
  const roll = useTransform(p, [0.08, 0.55], [0, -last]);
  const y = useTransform(roll, (v) => `${v}em`);
  const nameO = useTransform(p, [0.55, 0.68], [0, 1]);
  const nameY = useTransform(p, [0.55, 0.68], [30, 0]);
  const lineO = useTransform(p, [0.66, 0.78], [0, 1]);
  const picO = useTransform(p, [0.72, 0.86], [0, 1]);
  const picY = useTransform(p, [0.72, 0.86], [60, 0]);
  const S = (s) => (still ? undefined : s);
  return (
    <section className={"w2-launch" + (still ? " still" : "")} data-scene="paper" id="the-launch" data-id="launch" ref={ref} aria-labelledby="w2-launch-h">
      <div className="w2-launch-stage">
        <div className={"w2-wrap w2-launch-grid" + draftCls(drafts)}>
          <div className="w2-launch-text">
            <p className="w2-cal" aria-hidden="true">
              <span className="w2-cal-win">
                <motion.span className="w2-cal-col" style={still ? { y: `${-last}em` } : { y }}>
                  {months.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </motion.span>
              </span>
              {l.day && <span className="w2-cal-day">{l.day}</span>}
              <span className="w2-cal-y">2026</span>
            </p>
            <h2 id="w2-launch-h" className="w2-launch-h">
              <motion.span style={S({ opacity: nameO, y: nameY })}>{l.name}</motion.span>{" "}
              <motion.span className="w2-launch-l" style={S({ opacity: lineO })}>
                {l.line}
              </motion.span>
            </h2>
            <p className="sr-only">{l.date}</p>
          </div>
          {l.photo && (
            <motion.figure className="w2-launch-photo" style={S({ opacity: picO, y: picY })}>
              <Img im={l.photo} sizes="(min-width: 900px) 30vw, 70vw" />
            </motion.figure>
          )}
        </div>
      </div>
    </section>
  );
}
