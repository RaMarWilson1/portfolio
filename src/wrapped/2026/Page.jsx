import React, { Suspense, lazy } from "react";
import Wrapped from "../Wrapped";
import { resolveYear } from "../resolve";
import content from "./content";
import { story, mergeStory } from "./story";
// Resolves to the private owner-review overlay locally, and to null in every
// public build (see vite.config.js → wrappedPrivate).
import draft from "virtual:wrapped-private/2026";

const YEAR = resolveYear(content, draft);
// v2 prototype — only reachable in the owner's local review build at /2026?prototype.
const Prototype = lazy(() => import("../v2/Prototype"));

export default function Wrapped2026() {
  const proto = !!draft && typeof window !== "undefined" && new URLSearchParams(window.location.search).has("prototype");
  if (proto) {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#070A18" }} />}>
        <Prototype story={mergeStory(story, draft.story)} />
      </Suspense>
    );
  }
  return <Wrapped year={YEAR} />;
}
