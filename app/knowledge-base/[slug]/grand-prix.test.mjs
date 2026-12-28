import assert from "node:assert/strict";
import { test } from "node:test";
import { blockText, groupGrandPrix, parseGrandPrixFixture, splitGrandPrixYears } from "./grand-prix.mjs";

function block(key, text, style = "normal") {
  return { _key: key, _type: "block", style, children: [{ _key: `${key}-span`, _type: "span", text, marks: [] }], markDefs: [] };
}

test("groups current sections and keeps archive year headings inside the archive", () => {
  const body = [
    block("blank", " "),
    block("title", "Grand Prix 2026", "h2"),
    block("fixtures", "2026 FIXTURES", "h2"),
    block("race", "#1 | January | Race |"),
    block("archive", "Previous years", "h2"),
    block("year", "2025", "h2"),
    block("winners", "Winners"),
    block("notes", "Other information", "h2"),
    block("text", "Still visible"),
  ];
  const sections = groupGrandPrix(body);
  assert.deepEqual(sections.map((section) => section.title), ["2026 FIXTURES", "Previous years", "Other information"]);
  assert.deepEqual(sections[1].blocks, body.slice(5, 7));
});

test("splits inline bold years without losing winners, link marks or definitions", () => {
  const archive = block("archive", "");
  archive.children = [
    { _key: "year1", _type: "span", text: "2025", marks: ["strong"] },
    { _key: "report1", _type: "span", text: "\nRace reports", marks: ["report1"] },
    { _key: "winner1", _type: "span", text: "\nWinners\n1. First winner ", marks: [] },
    { _key: "year2", _type: "span", text: "\u200B2024\uFEFF", marks: ["strong"] },
    { _key: "report2", _type: "span", text: "\nRace reports", marks: ["report2"] },
    { _key: "winner2", _type: "span", text: "\nWinners\n1. Second winner", marks: [] },
  ];
  archive.markDefs = [
    { _key: "report1", _type: "link", href: "https://example.com/2025.pdf" },
    { _key: "report2", _type: "link", href: "https://example.com/2024.pdf" },
  ];
  const groups = splitGrandPrixYears([archive]);
  assert.deepEqual(groups.map((group) => group.year), [2025, 2024]);
  assert.equal(blockText(groups[0].blocks[0]), "\nRace reports\nWinners\n1. First winner ");
  assert.equal(blockText(groups[1].blocks[0]), "\nRace reports\nWinners\n1. Second winner");
  assert.deepEqual(groups[0].blocks[0].children[0].marks, ["report1"]);
  assert.deepEqual(groups[1].blocks[0].markDefs, archive.markDefs);
  assert.equal(blockText(archive), "2025\nRace reports\nWinners\n1. First winner \u200B2024\uFEFF\nRace reports\nWinners\n1. Second winner");
});

test("keeps unrecognised archive text visible and supports separate year headings", () => {
  const groups = splitGrandPrixYears([
    block("intro", "Archive notes"),
    block("year", "2025", "h2"),
    block("winners", "Winners"),
    block("year2", "2024", "h2"),
    block("winners2", "Earlier winners"),
  ]);
  assert.deepEqual(groups.map((group) => group.year), [null, 2025, 2024]);
  assert.equal(blockText(groups[1].blocks[0]), "Winners");
});

test("extracts fixture fields while retaining the report link and remaining text", () => {
  const race = block("race", "#1 | 25 January | Canterbury 10M\n| ");
  race.children.push({ _key: "link", _type: "span", text: "Race Report", marks: ["report"] });
  race.markDefs = [{ _key: "report", _type: "link", href: "https://example.com/report.pdf" }];
  const fixture = parseGrandPrixFixture(race);
  assert.equal(fixture.round, "1");
  assert.equal(fixture.date, "25 January");
  assert.equal(fixture.race, "Canterbury 10M");
  assert.equal(blockText(fixture.report), " Race Report");
  assert.deepEqual(fixture.report.children.at(-1).marks, ["report"]);
  assert.deepEqual(fixture.report.markDefs, race.markDefs);
  assert.equal(parseGrandPrixFixture(block("other", "Ordinary paragraph")), null);
  assert.equal(blockText(parseGrandPrixFixture(block("no-report", "#7 | August | Any Parkrun |")).report), "");
});

test("retains layout blocks within current sections and the correct archived year", () => {
  const section = { _type: "contentSection", _key: "section", heading: "Club races", tone: "sage", body: [] };
  const highlight = { _type: "contentHighlight", _key: "highlight", kind: "reminder", body: [] };
  const current = groupGrandPrix([block("heading", "Fixtures", "h2"), section, highlight]);
  assert.deepEqual(current[0].blocks, [section, highlight]);
  const years = splitGrandPrixYears([section, block("year", "2025", "h2"), highlight]);
  assert.deepEqual(years.map((group) => group.year), [null, 2025]);
  assert.deepEqual(years[0].blocks, [section]);
  assert.deepEqual(years[1].blocks, [highlight]);
  assert.equal(parseGrandPrixFixture(highlight), null);
});
