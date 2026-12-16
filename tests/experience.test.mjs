import { test } from "node:test";
import assert from "node:assert/strict";
import { toEntry } from "../api/experience.js";

test("experience entries are validated before they reach the page", () => {
  assert.equal(toEntry(null, "experience/x.json"), null);
  assert.equal(toEntry([], "experience/x.json"), null);
  assert.equal(toEntry({ role: "No org" }, "experience/x.json"), null);
  assert.equal(toEntry({ org: "   " }, "experience/x.json"), null);
  const e = toEntry({ org: "Acme", role: "Engineer", points: ["a", 3, "", "b"], order: "9", type: "weird", extra: "<script>" }, "experience/acme.json");
  assert.deepEqual(e.points, ["a", "b"]);
  assert.equal(e.order, 0);
  assert.equal(e.type, "role");
  assert.equal(e.slug, "experience/acme.json");
  assert.equal("extra" in e, false);
  assert.equal(toEntry({ org: "ColorStack", type: "community" }, "s").type, "community");
});
