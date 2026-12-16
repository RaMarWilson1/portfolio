import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { hashToId, prefersReducedMotion, scrollToSection } from "./nav";

// The one place scroll position is handled on navigation:
//   "/#work" (from anywhere) → scroll to that section once it has rendered
//   a new page without a hash → start at the top
export default function RouteScroll() {
  const { pathname, hash, key } = useLocation();
  const prevPath = useRef(null);

  useEffect(() => {
    const firstLoad = prevPath.current === null;
    const samePage = prevPath.current === pathname;
    prevPath.current = pathname;
    const smooth = samePage && !prefersReducedMotion();

    if (hash) {
      const id = hashToId(hash);
      if (!id) return;
      let tries = 0;
      let raf;
      const attempt = () => {
        if (scrollToSection(id, { smooth })) return;
        if (++tries < 120) raf = requestAnimationFrame(attempt); // ~2s: lazy routes
      };
      attempt();
      return () => cancelAnimationFrame(raf);
    }
    // Leave the browser's own restoration alone on a hard load/refresh.
    if (firstLoad) return;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
    // A new page: move focus to its content so screen readers start there and the
    // next Tab doesn't continue from a link on the page we just left. Lazy routes
    // may not have rendered <main> yet, so retry briefly.
    if (samePage) return;
    let tries = 0;
    let raf;
    const focusMain = () => {
      const main = document.getElementById("main");
      if (main) {
        if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
        main.focus({ preventScroll: true });
      } else if (++tries < 60) raf = requestAnimationFrame(focusMain);
    };
    focusMain();
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash, key]);

  return null;
}
