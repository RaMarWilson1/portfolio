import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Home from "./portfolio/Home";
import SiteNav from "./portfolio/SiteNav";
import SiteFooter from "./portfolio/SiteFooter";
import RouteScroll from "./portfolio/RouteScroll";
import RouteMeta from "./portfolio/RouteMeta";
import ErrorBoundary from "./portfolio/ErrorBoundary";
import NotFound from "./portfolio/NotFound";

// The homepage ships in the main bundle (it's the first paint for most visits).
// Every other page loads on demand. Route <head> tags don't depend on this: they
// are baked into each route's HTML at build time (vite.config.js → seoPages).
const Studio = lazy(() => import("./portfolio/Studio"));
const Newsletter = lazy(() => import("./components/Newsletter"));
const Photography = lazy(() => import("./components/Photography"));
const Poetry = lazy(() => import("./components/Poetry"));
const Wrapped2026 = lazy(() => import("./wrapped/2026/Page"));
const Resumes = lazy(() => import("./portfolio/Resumes"));

// While a page's code loads: the same night background, nothing that flashes.
const Loading = () => <div style={{ minHeight: "100vh", background: "#070A18" }} aria-busy="true" />;

// Sub-pages share the portfolio dark theme, nav and footer with the homepage.
const Sub = ({ children }) => (
  <div style={{ minHeight: "100vh", background: "#070A18", color: "#EEF1FA" }}>
    <SiteNav />
    <main id="main">
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </main>
    <SiteFooter />
  </div>
);

const App = () => {
  return (
    <ErrorBoundary>
      {/* Framer Motion animations respect prefers-reduced-motion site-wide. */}
      <MotionConfig reducedMotion="user">
        <Router>
          <RouteScroll />
          <RouteMeta />
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/2026" element={<Wrapped2026 />} />
              <Route path="/newsletter" element={<Sub><Newsletter /></Sub>} />
              <Route path="/photography" element={<Sub><Photography /></Sub>} />
              <Route path="/poetry" element={<Sub><Poetry /></Sub>} />
              <Route path="/resume" element={<Sub><Resumes /></Sub>} />
              <Route path="/studio" element={<Studio />} />
              <Route path="*" element={<Sub><NotFound /></Sub>} />
            </Routes>
          </Suspense>
        </Router>
      </MotionConfig>
    </ErrorBoundary>
  );
};

export default App;
