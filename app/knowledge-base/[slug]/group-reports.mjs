// @ts-check

/** @typedef {NonNullable<import("../../../sanity.types").ArticleQueryResult>["body"][number]} ArticleBlock */
/** @typedef {{ kind: "text", blocks: ArticleBlock[] } | { kind: "year", year: number, blocks: ArticleBlock[] }} ReportGroup */

/** @param {ArticleBlock[]} body */
export function groupReports(body) {
  /** @type {ReportGroup[]} */
  const groups = [];

  for (const block of body) {
    const heading = block._type === "block" && block.style === "h2"
      ? block.children?.map((child) => child.text ?? "").join("").trim()
      : undefined;
    const year = heading?.match(/^(\d{4})\b/)?.[1];
    const previous = groups[groups.length - 1];

    if (year) {
      const number = Number(year);
      if (previous?.kind === "year" && previous.year === number) previous.blocks.push(block);
      else groups.push({ kind: "year", year: number, blocks: [block] });
    } else if (block._type === "block" && block.style === "h2") {
      groups.push({ kind: "text", blocks: [block] });
    } else if (previous) {
      previous.blocks.push(block);
    } else {
      groups.push({ kind: "text", blocks: [block] });
    }
  }

  return groups;
}
