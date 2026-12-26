import assert from "node:assert/strict";
import { test } from "node:test";
import { groupReports } from "./group-reports.mjs";

function block(key, text, style = "normal") {
  return { _key: key, _type: "block", style, children: [{ _key: `${key}-span`, _type: "span", text }] };
}

test("groups adjacent meetings from the same year without losing their content", () => {
  const body = [
    block("intro", "Introduction"),
    block("agm", "2026 annual general meeting", "h2"),
    block("agm-link", "Agenda"),
    block("committee", "2026 committee meeting", "h2"),
    block("minutes", "Minutes"),
    block("old", "2025 annual general meeting", "h2"),
    block("old-link", "Agenda"),
  ];
  const groups = groupReports(body);
  assert.deepEqual(groups.map((group) => group.kind === "year" ? group.year : "text"), ["text", 2026, 2025]);
  assert.deepEqual(groups.flatMap((group) => group.blocks), body);
  assert.equal(groups[1].blocks.length, 4);
});

test("leaves unrecognised headings and their following content visible", () => {
  const body = [
    block("year", "2025 meeting", "h2"),
    block("notes", "Important information", "h2"),
    block("paragraph", "Please read this."),
  ];
  const groups = groupReports(body);
  assert.deepEqual(groups.map((group) => group.kind), ["year", "text"]);
  assert.deepEqual(groups[1].blocks, body.slice(1));
  assert.deepEqual(groupReports([]), []);
});

test("keeps layout blocks alongside the relevant report year", () => {
  const highlight = { _type: "contentHighlight", _key: "notice", kind: "information", body: [] };
  const section = { _type: "contentSection", _key: "section", heading: "Meeting notes", tone: "plain", body: [] };
  const body = [highlight, block("year", "2025 meeting", "h2"), section];
  const groups = groupReports(body);
  assert.deepEqual(groups[0].blocks, [highlight]);
  assert.equal(groups[1].year, 2025);
  assert.deepEqual(groups.flatMap((group) => group.blocks), body);
});
