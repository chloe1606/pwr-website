import assert from "node:assert/strict";
import { test } from "node:test";
import { groupEventBody } from "./group-event-body.mjs";

function heading(key, text) {
  return { _key: key, _type: "block", style: "h3", children: [{ _type: "span", text }] };
}

function card(key, title, href, description = "A short description", linkText = "See the races") {
  return {
    _key: key, _type: "block", style: "normal", level: 1, listItem: "bullet",
    children: [
      { _type: "span", text: title, marks: ["strong"] },
      { _type: "span", text: `\n${description}\n`, marks: [] },
      { _type: "span", text: linkText, marks: ["link"] },
    ],
    markDefs: [{ _key: "link", _type: "link", href }],
  };
}

test("reads editable descriptions and calls to action and applies section tones", () => {
  const groups = groupEventBody([
    heading("club", "Club races & challenges"),
    card("gp", "Grand Prix", "/knowledge-base/grand-prix-2026"),
    card("yacht", "Yacht Races", "/knowledge-base/pwr-yacht-races"),
    heading("external", "Races & leagues"),
    card("league", "Assembly League", "/knowledge-base/assembly-league"),
  ]);
  assert.deepEqual(groups.map((group) => group.kind), ["text", "cards", "text", "cards"]);
  assert.equal(groups[1].cards.length, 2);
  assert.equal(groups[1].cards[0].description, "A short description");
  assert.equal(groups[1].cards[0].linkText, "See the races");
  assert.equal(groups[1].cards[0].href, "/knowledge-base/grand-prix-2026");
  assert.equal(groups[1].cards[0].tone, "club");
  assert.equal(groups[3].cards[0].tone, "external");
});

test("separates the compact calendar from ordinary cards and retains old link-only cards", () => {
  const old = card("old", "Old card", "/old");
  old.children = [{ _type: "span", text: "Old card", marks: ["link"] }];
  const groups = groupEventBody([old, card("calendar", "What's coming up?", "/knowledge-base/calendar"), old]);
  assert.deepEqual(groups.map((group) => group.kind), ["cards", "calendar", "cards"]);
  assert.equal(groups[0].cards[0].title, "Old card");
  assert.equal(groups[0].cards[0].linkText, "Read more");
  assert.equal(groups[1].card.title, "What's coming up?");
});

test("leaves mixed inline content, multiple links and nested lists as Portable Text", () => {
  const mixed = card("mixed", "A title", "/one");
  mixed.children[1].marks = ["another"];
  mixed.markDefs.push({ _key: "another", _type: "link", href: "/two" });
  const nested = { ...card("nested", "Nested card", "/nested"), level: 2 };
  const body = [mixed, nested, heading("heading", "Notes")];
  const groups = groupEventBody(body);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].blocks, body);
});

test("keeps layout blocks between legacy event cards in their original order", () => {
  const highlight = { _type: "contentHighlight", _key: "reminder", kind: "reminder", body: [] };
  const section = { _type: "contentSection", _key: "section", tone: "sage", body: [] };
  const groups = groupEventBody([card("before", "Before", "/before"), highlight, section, card("after", "After", "/after")]);
  assert.deepEqual(groups.map((group) => group.kind), ["cards", "text", "cards"]);
  assert.deepEqual(groups[1].blocks, [highlight, section]);
});
