import React, { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { draftCls } from "./core";

/* 8 · App Store — technique: the number, then the field flips (approved).
   Six rejections count up on coral, each one stamped; then the whole field
   turns gold for “Approved.” The public build counts the verified platforms. */
export default function Milestone({ m, still, drafts }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const a = m.appStore;
  const total = a ? a.rejections : m.fact.value;
  const gold = useTransform(p, [0.5, 0.58], [0, 1]);
  const appr = useTransform(p, [0.55, 0.68], [0, 1]);
  const apprS = useTransform(p, [0.55, 0.68], [0.7, 1]);
  const react = useTransform(p, [0.7, 0.8], [0, 1]);
  const nxt = useTransform(p, [0.82, 0.92], [0, 1]);
  const rejO = useTransform(p, [0.52, 0.6], [1, 0]);
  const cnt = useTransform(p, [0.06, a ? 0.46 : 0.5], [0, total]);
  const [n, setN] = useState(still ? total : 0);
  useMotionValueEvent(cnt, "change", (x) => setN(Math.max(0, Math.min(total, Math.round(x)))));
  const shown = still ? total : n;

  if (!a) {
    return (
      <section className={"w2-ms pub" + (still ? " still" : "")} data-scene="coral" data-blend="in" id="app-store" data-id="milestone" ref={ref} aria-labelledby="w2-ms-h">
        <div className="w2-ms-stage">
          <div className="w2-ms-rej">
            <p className="w2-ms-n" aria-hidden="true">
              {shown}
            </p>
            <h2 id="w2-ms-h" className="w2-ms-l">
              <span className="sr-only">{total} </span>
              {m.fact.label}
            </h2>
            <p className="w2-ms-next">{m.fact.detail}</p>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className={"w2-ms" + (still ? " still" : "")} data-scene="coral" data-scene-end="gold" data-blend="in" id="app-store" data-id="milestone" ref={ref} aria-labelledby="w2-ms-h">
      <div className="w2-ms-stage">
        <motion.div className="w2-ms-gold" style={still ? { opacity: 1 } : { opacity: gold }} aria-hidden="true" />
        <motion.div className={"w2-ms-rej" + draftCls(drafts)} style={still ? undefined : { opacity: rejO }}>
          <p className="w2-ms-n" aria-hidden="true">
            {shown}
          </p>
          <h2 id="w2-ms-h" className="w2-ms-l">
            App Store rejections<span className="sr-only">: {a.rejections}, then approved.</span>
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
          <motion.p className="w2-ms-next" style={still ? undefined : { opacity: nxt }}>
            {a.next}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
