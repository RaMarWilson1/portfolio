import React from "react";
import Wrapped from "../Wrapped";
import { resolveYear } from "../resolve";
import content from "./content";
// Resolves to the private owner-review overlay locally, and to null in every
// public build (see vite.config.js → wrappedPrivate).
import draft from "virtual:wrapped-private/2026";

const YEAR = resolveYear(content, draft);

export default function Wrapped2026() {
  return <Wrapped year={YEAR} />;
}
