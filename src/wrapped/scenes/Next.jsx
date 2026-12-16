import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Img from "./Img";
import { draftCls } from "./core";

/* 6 · So, what's next? — technique: a reading light.
   May to August, told by the three newsletter titles he actually published,
   in order. The title crossing the middle of the screen comes up to full ink
   and the others stay quiet, so the summer reads one date at a time. */
function Issue({ x, still }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(p, [0.18, 0.4, 0.6, 0.82], [0.2, 1, 1, 0.2]);
  const xs = useTransform(p, [0.18, 0.4, 0.6, 0.82], [0, 14, 14, 0]);
  return (
    <motion.li ref={ref} className="w2-idx-row" style={still ? undefined : { opacity }}>
      <span className="w2-idx-d">{x.date}</span>
      <motion.a className="w2-idx-t" href={x.href} target="_blank" rel="noopener noreferrer" style={still ? undefined : { x: xs }}>
        {x.title}
      </motion.a>
    </motion.li>
  );
}

export default function Next({ n, still, drafts }) {
  return (
    <section className="w2-next" data-scene="paper" id="whats-next" data-id="next" aria-labelledby="w2-next-h">
      <div className="w2-wrap w2-next-grid">
        <header className="w2-next-head">
          <p className="w2-date">{n.date}</p>
          <h2 id="w2-next-h" className="w2-display">
            {n.title}
          </h2>
          {n.lines?.length > 0 && (
            <div className={"w2-next-lines" + draftCls(drafts)}>
              {n.lines.map((t) => (
                <p key={t} className="w2-voice">
                  {t}
                </p>
              ))}
            </div>
          )}
        </header>
        {n.photo && (
          <figure className={"w2-next-photo" + draftCls(drafts)}>
            <Img im={n.photo} sizes="(min-width: 960px) 30vw, 80vw" />
          </figure>
        )}
        <div className="w2-next-issues">
          <h3 className="w2-idx-h">Between Commits, that summer</h3>
          <ol className="w2-idx">
            {n.issues.map((x) => (
              <Issue key={x.title} x={x} still={still} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
