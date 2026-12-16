import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll } from "framer-motion";
import { usePrefersReducedMotion } from "../lib/useReducedMotion";
import { track } from "../lib/analytics";
import { useField, useNarrow } from "./scenes/core";
import Opening from "./scenes/Opening";
import Semester from "./scenes/Semester";
import OneMoreDay from "./scenes/OneMoreDay";
import Graduation from "./scenes/Graduation";
import Court from "./scenes/Court";
import Life from "./scenes/Life";
import Next from "./scenes/Next";
import Evolution from "./scenes/Evolution";
import Milestone from "./scenes/Milestone";
import Poetry from "./scenes/Poetry";
import Launch from "./scenes/Launch";
import Spotlight from "./scenes/Spotlight";
import Finale from "./scenes/Finale";
import Letter from "./scenes/Letter";
import "../portfolio/portfolio.css";
import "./wrapped.css";

// 2026 Wrapped: the year in the order it happened. Native scroll drives everything: every transform is scrubbed
// and reversible, pins are short, nothing plays on its own. Each scene uses its
// own technique (see the header comment in each scene). With reduced motion,
// every scene renders its finished composition.
export default function Wrapped({ story }) {
  const still = usePrefersReducedMotion();
  const narrow = useNarrow();
  const rootRef = useRef(null);
  const fieldRef = useRef(null);
  useField(rootRef, fieldRef);
  const { scrollYProgress } = useScroll();
  // "Completed" = the letter's signature came into view once. No content in the event.
  useEffect(() => {
    const el = rootRef.current?.querySelector(".w2-letter-sign");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) {
        track("wrapped_completed", { year: 2026 });
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const s = story;
  const d = s.hasDrafts;
  return (
    <div className={"w2 live" + (still ? " is-still" : "")} ref={rootRef}>
      <div className="w2-field" ref={fieldRef} aria-hidden="true" />
      <a className="sn-skip" href="#main">
        Skip to content
      </a>
      <header className="w2-bar">
        <Link to="/" className="w2-home">
          <span aria-hidden="true">←</span> Ra’Mar Wilson
        </Link>
        <span className="w2-bar-t" aria-hidden="true">
          2026
        </span>
        <motion.span className="w2-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      </header>
      {d && <p className="w2-review-flag">Private review build · dashed = not approved for publication</p>}
      <main id="main" tabIndex={-1}>
        <Opening o={s.opening} still={still} narrow={narrow} />
        <Semester s={s.semester} still={still} drafts={d} />
        <OneMoreDay d={s.omd} still={still} drafts={d} />
        <Court c={s.court} still={still} drafts={d} />
        <Graduation g={s.graduation} still={still} drafts={d} />
        <Next n={s.next} still={still} drafts={d} />
        <Evolution e={s.evolution} still={still} drafts={d} />
        <Milestone m={s.milestones} still={still} drafts={d} />
        <Poetry v={s.poetry} still={still} drafts={d} />
        <Life l={s.life} still={still} drafts={d} />
        <Launch l={s.launch} still={still} drafts={d} />
        <Spotlight c={s.spotlight} still={still} drafts={d} />
        <Finale f={s.finale} still={still} drafts={d} narrow={narrow} />
        <Letter l={s.letter} still={still} drafts={d} />
      </main>
    </div>
  );
}
