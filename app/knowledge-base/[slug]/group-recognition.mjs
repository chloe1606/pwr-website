// @ts-check
import {blockText, groupGrandPrix} from "./grand-prix.mjs";

/** @typedef {NonNullable<import("../../../sanity.types").ArticleQueryResult>["body"][number]} ArticleBlock */
/** @typedef {Extract<ArticleBlock, {_type: "block"}>} TextBlock */
/** @typedef {{key: string, cells: TextBlock[]}} RecordRow */
/** @typedef {{kind: "table", key: string, headers: string[], rows: RecordRow[]} | {kind: "content", blocks: ArticleBlock[]}} RecordPart */
/** @typedef {{title: string, blocks: ArticleBlock[]}} AwardSection */

/** @param {string} text */
const clean = (text) => text.replace(/[\u200B-\u200D\uFEFF]/g, "").trim();

/** @param {TextBlock} block @param {number} start @param {number} end @returns {TextBlock} */
function sliceBlock(block, start, end) {
  let offset = 0;
  const children = (block.children ?? []).flatMap((child) => {
    const text = child.text ?? "";
    const from = Math.max(0, start - offset);
    const to = Math.min(text.length, end - offset);
    offset += text.length;
    return from < to ? [{...child, text: text.slice(from, to)}] : [];
  });
  return {...block, _key: `${block._key}-${start}-${end}`, style: "normal", children};
}

/** @param {ArticleBlock[]} body */
export function groupClubRecords(body) {
  return groupGrandPrix(body).map((section) => {
    /** @type {RecordPart[]} */
    const parts = [];
    /** @type {string[] | null} */
    let headers = null;
    /** @type {Extract<RecordPart, {kind: "table"}> | null} */
    let table = null;
    for (const block of section.blocks) {
      const text = blockText(block);
      if (block._type === "block" && !clean(text)) continue;
      const values = text.split("|");
      const labels = values.map(clean);
      if (block._type === "block" && labels.length >= 4 && /^(Age Category|Name)$/i.test(labels[0]) && /^Date$/i.test(labels.at(-1) ?? "")) {
        if (!headers || headers.join("|") !== labels.join("|")) table = null;
        headers = labels;
        if (!table) {
          table = {kind: "table", key: block._key, headers, rows: []};
          parts.push(table);
        }
        continue;
      }
      if (block._type === "block" && headers && values.length === headers.length) {
        if (!table) {
          table = {kind: "table", key: block._key, headers, rows: []};
          parts.push(table);
        }
        let start = 0;
        const cells = values.map((value) => {
          const cell = sliceBlock(block, start, start + value.length);
          start += value.length + 1;
          return cell;
        });
        table.rows.push({key: block._key, cells});
      } else {
        table = null;
        const last = parts.at(-1);
        if (last?.kind === "content") last.blocks.push(block);
        else parts.push({kind: "content", blocks: [block]});
      }
    }
    return {title: section.title, parts};
  });
}

const awardHeading = /^[ \t]*(Criteria and eligibility|Runner\(s\) of the Year|Most Improved Runner\(s\) of the Year|Overall Contribution to the Club|Process)[ \t\r]*$/gm;

/** @param {ArticleBlock[]} body */
export function groupClubAwards(body) {
  /** @type {AwardSection[]} */
  const sections = [];
  /** @param {ArticleBlock} block */
  const append = (block) => {
    if (block._type === "block" && !clean(blockText(block))) return;
    if (!sections.length) sections.push({title: "", blocks: []});
    sections[sections.length - 1].blocks.push(block);
  };
  for (const block of body) {
    if (block._type !== "block") { append(block); continue; }
    const text = blockText(block);
    if (block.style === "h2" || block.style === "h3") {
      sections.push({title: clean(text), blocks: []});
      continue;
    }
    let start = 0;
    for (const match of text.matchAll(awardHeading)) {
      append(sliceBlock(block, start, match.index));
      sections.push({title: match[1], blocks: []});
      start = match.index + match[0].length;
    }
    append(start ? sliceBlock(block, start, text.length) : block);
  }
  return sections.filter((section) => section.blocks.length);
}

/** @param {ArticleBlock[]} blocks */
export function splitAwardCategories(blocks) {
  for (const [index, block] of blocks.entries()) {
    if (block._type !== "block") continue;
    const text = blockText(block);
    const matches = [...text.matchAll(/^[ \t]*(\d+)\.[ \t]+([^\n\r]+)[ \t]*$/gm)];
    if (!matches.length) continue;
    const last = matches[matches.length - 1];
    const gaps = matches.slice(1).map((match, i) => text.slice(matches[i].index + matches[i][0].length, match.index));
    if (gaps.some((gap) => clean(gap))) continue;
    return {
      before: [...blocks.slice(0, index), sliceBlock(block, 0, matches[0].index)],
      cards: matches.map((match) => {
        const start = match.index + match[0].indexOf(match[2]);
        return {number: match[1], block: sliceBlock(block, start, start + match[2].length)};
      }),
      after: [sliceBlock(block, last.index + last[0].length, text.length), ...blocks.slice(index + 1)],
    };
  }
  return {before: blocks, cards: [], after: []};
}

/** @param {ArticleBlock[]} blocks */
export function awardTimetable(blocks) {
  const text = blocks.map(blockText).join("\n");
  const invitation = text.match(/In (\w+) of each year, the Committee will approach the membership/i)?.[1];
  const deadline = text.match(/deadline for nominations will be the ([^.\n]+)/i)?.[1];
  const announcement = text.match(/Winners will be announced at the Club AGM in (\w+)/i)?.[1];
  return invitation && deadline && announcement ? [
    {when: invitation, stage: "Nominations invited"},
    {when: deadline, stage: "Nominations close"},
    {when: announcement, stage: "Winners announced at the Club AGM"},
  ] : [];
}
