import { test } from "node:test";
import assert from "node:assert/strict";
import { filterRoster } from "../src/filterRoster.js";
import { roster } from "../src/pokemon.js";

function ids(records) {
  return records.map(pokemon => pokemon.id);
}

test("squ and Water match Squirtle", () => {
  assert.deepStrictEqual(ids(filterRoster(roster, "squ", "Water")), [7]);
});

test("squ and Fire have no match", () => {
  assert.deepStrictEqual(ids(filterRoster(roster, "squ", "Fire")), []);
});

test("search ignores spaces and capital letters", () => {
  assert.deepStrictEqual(ids(filterRoster(roster, "  SQU  ", "All")), [7]);
});

test("blank search and All show the full roster", () => {
  assert.deepStrictEqual(ids(filterRoster(roster, "", "All")), roster.map(pokemon => pokemon.id));
});

test("dual types can match the second type", () => {
  const dualType = roster.find(pokemon => (pokemon.type || "").includes("/"));
  assert.ok(dualType);
  const secondType = dualType.type.split("/")[1].trim();
  assert.ok(ids(filterRoster(roster, dualType.name, secondType)).includes(dualType.id));
});
