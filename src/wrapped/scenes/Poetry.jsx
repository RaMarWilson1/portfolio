import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { draftCls } from "./core";

/* 9 · No Clean Version — technique: a focus pull.
   The first filmed poem is called “Smudge”, so its title arrives smudged:
   out of focus and faint, it sharpens as you scroll toward it, the way a
   thought becomes a line. Normal flow, no pin. */
export default function Poetry({ v, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start end", "center 55%"],
  });
  const blur = useTransform(p, [0.15, 0.85], [22, 0]);
  const filter = useMotionTemplate`blur(${blur}px)`;
  const opacity = useTransform(p, [0.1, 0.7], [0.15, 1]);
  const spread = useTransform(p, [0.15, 0.85], ["0.08em", "-0.035em"]);
  const lines = v.lines || [];
  return (
    <section className="w2-poe" data-scene="paper" id="no-clean-version" data-id="poetry" aria-labelledby="w2-poe-h">
      <div className="w2-wrap" ref={ref}>
        {lines[0] && <p className={"w2-voice w2-poe-lead" + draftCls(drafts)}>{lines[0]}</p>}
        <p className="w2-date">
          {v.series} · {v.date}
        </p>
        <h2 id="w2-poe-h" className="w2-poe-t">
          <motion.span style={still ? undefined : { filter, opacity, letterSpacing: spread }}>{v.title}</motion.span>
        </h2>
        {lines[1] && <p className={"w2-voice w2-poe-after" + draftCls(drafts)}>{lines[1]}</p>}
        <p className="w2-poe-foot">
          {v.also && (
            <span>
              Also that fall: “{v.also.title}” · {v.also.date}
            </span>
          )}
          <Link className="w2-link" to={v.to}>
            Read No Clean Version <span aria-hidden="true">→</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
