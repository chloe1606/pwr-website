import { blockText, groupGrandPrix, parseGrandPrixFixture, splitGrandPrixYears } from "./grand-prix.mjs";

function markPlainArchiveYears(blocks) {
  return blocks.map((block) => block._type !== "block" ? block : {
    ...block, children: block.children.flatMap((child) => {
      if (child.marks?.length) return [child];
      const pieces = [];
      let offset = 0;
      for (const match of child.text.matchAll(/\b(19\d{2}|20\d{2}|21\d{2})(?=\s*\n)/g)) {
        if (match.index > offset) pieces.push({ ...child, _key: `${child._key}-${pieces.length}`, text: child.text.slice(offset, match.index) });
        pieces.push({ ...child, _key: `${child._key}-${pieces.length}`, text: match[1], marks: ["strong"] });
        offset = match.index + match[1].length;
      }
      if (!pieces.length) return [child];
      if (offset < child.text.length) pieces.push({ ...child, _key: `${child._key}-${pieces.length}`, text: child.text.slice(offset) });
      return pieces;
    }),
  });
}

export function structureCompetition(body) {
  return groupGrandPrix(body).map((section) => {
    const base = { _type: "competitionSection", _key: section.blocks[0]._key, heading: section.title };
    if (/^previous years$/i.test(section.title)) {
      const trailingBody = section.blocks.filter((block) => /^View the original club page$/i.test(blockText(block).trim()));
      const archive = section.blocks.filter((block) => !trailingBody.includes(block));
      let groups = splitGrandPrixYears(archive);
      if (!groups.some((group) => group.year !== null)) groups = splitGrandPrixYears(markPlainArchiveYears(archive));
      return { ...base, kind: "archive",
        body: groups.filter((group) => group.year === null).flatMap((group) => group.blocks),
        years: groups.filter((group) => group.year !== null).map((group) => ({
          _type: "competitionYear", _key: `year-${group.year}`, year: group.year, body: group.blocks,
        })), trailingBody };
    }
    if (/fixtures/i.test(section.title)) {
      const fixtures = section.blocks.flatMap((block) => {
        const fixture = parseGrandPrixFixture(block);
        return fixture ? [{ _type: "competitionFixture", _key: block._key, round: Number(fixture.round),
          date: fixture.date, race: fixture.race, report: [fixture.report] }] : [];
      });
      return { ...base, kind: "fixtures", fixtures,
        body: section.blocks.filter((block) => !parseGrandPrixFixture(block) && !/^\s*\|\s*Date\s*\|\s*(?:Race|Location)\s*\|\s*$/i.test(blockText(block))) };
    }
    return { ...base, kind: "content", body: section.blocks };
  });
}

export function structureReports(body) {
  const sections = [];
  for (const block of body) {
    if (block._type === "block" && block.style === "h2") {
      const heading = blockText(block).trim();
      const year = heading.match(/^(\d{4})\b/)?.[1];
      sections.push({ _type: "reportSection", _key: block._key, heading, ...(year ? { year: Number(year) } : {}), body: [] });
    } else {
      if (!sections.length) sections.push({ _type: "reportSection", _key: block._key, body: [] });
      sections.at(-1).body.push(block);
    }
  }
  return sections;
}
