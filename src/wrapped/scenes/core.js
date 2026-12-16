import { useEffect, useSyncExternalStore } from "react";

export const clamp01 = (v) => Math.max(0, Math.min(1, v));

/* ── narrow screens (phones, portrait tablets) choose vertical compositions ── */
const NARROW = "(max-width: 760px)";
const subNarrow = (cb) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export const useNarrow = () =>
  useSyncExternalStore(subNarrow, () => typeof window !== "undefined" && !!window.matchMedia?.(NARROW).matches, () => false);

/* ── the colour field ──
   One fixed backdrop behind the page. Its colour is a continuous function of
   scroll: each scene owns a field (data-scene), and across every boundary the
   field blends from one to the next over most of a screen height, so navy,
   paper, coral and gold hand over instead of cutting. A scene can end on a
   different field than it starts (data-scene-end). Colour is not motion, so the
   blend also runs with reduced motion. Without JS, each scene paints its own
   field (CSS) and nothing depends on this. */
const FIELDS = {
  navy: [7, 10, 24],
  court: [13, 20, 48],
  paper: [239, 232, 220],
  coral: [242, 118, 92],
  gold: [242, 184, 92],
};
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * ease(t)));

export function useField(rootRef, backdropRef) {
  useEffect(() => {
    const root = rootRef.current;
    const bd = backdropRef.current;
    if (!root || !bd) return;
    let scenes = [];
    let raf = 0;
    const measure = () => {
      scenes = [...root.querySelectorAll("[data-scene]")].map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        return {
          top,
          bottom: top + r.height,
          c: FIELDS[el.dataset.scene] || FIELDS.navy,
          end: FIELDS[el.dataset.sceneEnd] || FIELDS[el.dataset.scene] || FIELDS.navy,
          // data-blend="in": this scene takes the whole hand-over inside its own
          // opening (used where the scene's first screen is empty), so the
          // scene before it keeps a clean field to the end.
          blendIn: el.dataset.blend === "in",
        };
      });
    };
    const paint = () => {
      raf = 0;
      if (!scenes.length) return;
      const h = window.innerHeight;
      const mid = window.scrollY + h * 0.5;
      let i = scenes.findIndex((s) => mid < s.bottom);
      if (i < 0) i = scenes.length - 1;
      const s = scenes[i];
      const band = Math.min(h * 0.34, (s.bottom - s.top) / 2);
      let col = s.c;
      const next = scenes[i + 1];
      if (i > 0 && s.blendIn && mid < s.top + 2 * band) {
        col = mix(scenes[i - 1].end, s.c, clamp01((mid - s.top) / (2 * band)));
      } else if (i > 0 && !s.blendIn && mid < s.top + band) {
        col = mix(scenes[i - 1].end, s.c, clamp01(0.5 + (mid - s.top) / (2 * band)));
      } else if (next && !next.blendIn && mid > s.bottom - band) {
        col = mix(s.end, next.c, clamp01((mid - (s.bottom - band)) / (2 * band)));
      } else if (s.end !== s.c) {
        col = mid > (s.top + s.bottom) / 2 ? s.end : s.c;
      }
      bd.style.backgroundColor = `rgb(${col.join(",")})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    paint();
    const ro = "ResizeObserver" in window ? new ResizeObserver(onResize) : null;
    ro?.observe(root);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [rootRef, backdropRef]);
}

/* Private review build only: dashed outline marks unapproved material. */
export const draftCls = (drafts, on = true) => (drafts && on ? " is-draft" : "");
