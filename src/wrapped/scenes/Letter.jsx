import React, { useRef } from "react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import { draftCls } from "./core";

/* 14 · The letter — technique: the ink catches up with you.
   Each paragraph starts pale and fills with ink, word by word in reading
   order, as you read it. Nothing comes after the signature. */
function Ink({ children, still, as = "p", className }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({
    target: ref,
    offset: ["start 85%", "end 55%"],
  });
  const pos = useTransform(p, [0, 1], [100, 0]);
  const backgroundPosition = useMotionTemplate`${pos}% 0`;
  const Tag = motion[as];
  return (
    <Tag ref={ref} className={className}>
      <motion.span className={still ? "w2-ink done" : "w2-ink"} style={still ? undefined : { backgroundPosition }}>
        {children}
      </motion.span>
    </Tag>
  );
}

export default function Letter({ l, still, drafts }) {
  const L = l.letter;
  return (
    <section className="w2-letter" data-scene="paper" id="dear-future-me" data-id="letter" aria-labelledby="w2-letter-h">
      <div className={"w2-letter-sheet" + draftCls(drafts, !!L)}>
        {L ? (
          <>
            <h2 id="w2-letter-h" className="w2-letter-sal">
              {L.salutation}
            </h2>
            {L.paragraphs.map((para) => (
              <div key={para} className="w2-letter-para">
                {para.split("\n").map((t) => (
                  <Ink key={t} still={still} className="w2-letter-p">
                    {t}
                  </Ink>
                ))}
              </div>
            ))}
            <p className="w2-letter-sign">
              {L.signoff}
              {L.date && (
                <>
                  <br />
                  {L.date}
                </>
              )}
            </p>
          </>
        ) : (
          <>
            <h2 id="w2-letter-h" className="sr-only">
              The close
            </h2>
            <Ink still={still} className="w2-letter-p close">
              {l.closing}
            </Ink>
            <p className="w2-letter-sign">{l.signoff}</p>
          </>
        )}
      </div>
    </section>
  );
}
