import React, { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { draftCls } from "./core";

/* 8 · Six times — technique: the number, then the field flips (approved).
   Six App Store rejections count up on coral, each one stamped; then the
   whole field turns gold for the approval. Summer, not December. All content
   comes from the private overlay; renders nothing without it. */
export default function Milestone(props) {
  return props.m?.appStore ? <MilestoneScene {...props} /> : null;
}

function MilestoneScene({ m, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const a = m.appStore;
  const total = a.rejections;
  const gold = useTransform(p, [0.5, 0.58], [0, 1]);
  const appr = useTransform(p, [0.55, 0.68], [0, 1]);
  const apprS = useTransform(p, [0.55, 0.68], [0.7, 1]);
  const react = useTransform(p, [0.7, 0.8], [0, 1]);
  const dateO = useTransform(p, [0.8, 0.9], [0, 1]);
  const rejO = useTransform(p, [0.52, 0.6], [1, 0]);
  const cnt = useTransform(p, [0.06, 0.46], [0, total]);
  const [n, setN] = useState(still ? total : 0);
  useMotionValueEvent(cnt, "change", (x) => setN(Math.max(0, Math.min(total, Math.round(x)))));
  const shown = still ? total : n;
  return (
    <section className={"w2-ms" + (still ? " still" : "")} data-scene="coral" data-scene-end="gold" data-blend="in" id="six-times" data-id="milestone" ref={ref} aria-labelledby="w2-ms-h">
      <div className="w2-ms-stage">
        <motion.div className="w2-ms-gold" style={still ? { opacity: 1 } : { opacity: gold }} aria-hidden="true" />
        <motion.div className={"w2-ms-rej" + draftCls(drafts)} style={still ? undefined : { opacity: rejO }}>
          <p className="w2-ms-n" aria-hidden="true">
            {shown}
          </p>
          <h2 id="w2-ms-h" className="w2-ms-l">
            {a.label}
            <span className="sr-only">
              {" "}
              {a.rejections}, then {a.approved}
            </span>
          </h2>
          <ol className="w2-ms-marks" aria-hidden="true">
            {Array.from({ length: a.rejections }, (_, i) => (
              <li key={i} className={still || i < n ? "on" : undefined}>
                Rejected
              </li>
            ))}
          </ol>
        </motion.div>
        <motion.div className={"w2-ms-approved" + draftCls(drafts)} style={still ? undefined : { opacity: appr, scale: apprS }}>
          <p className="w2-ms-big">{a.approved}</p>
          <motion.p className="w2-voice ink" style={still ? undefined : { opacity: react }}>
            {a.reaction}
          </motion.p>
          <motion.p className="w2-date w2-ms-date" style={still ? undefined : { opacity: dateO }}>
            {a.date}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
