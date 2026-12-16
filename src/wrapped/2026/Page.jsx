import React from "react";
import Wrapped from "../Wrapped";
import { story, mergeStory } from "./story";
// Resolves to the private owner-review overlay locally, and to null in every
// public build (see vite.config.js → wrappedPrivate).
import draft from "virtual:wrapped-private/2026";

const STORY = mergeStory(story, draft?.story);

export default function Wrapped2026() {
  return <Wrapped story={STORY} />;
}
