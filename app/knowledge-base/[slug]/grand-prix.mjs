// @ts-check

/** @typedef {NonNullable<import("../../../sanity.types").ArticleQueryResult>["body"][number]} ArticleBlock */
/** @typedef {Extract<ArticleBlock, {_type: "block"}>} TextBlock */
/** @typedef {{ title: string, blocks: ArticleBlock[] }} Section */
/** @typedef {{ year: number | null, blocks: ArticleBlock[] }} YearGroup */

/** @param {string} title */
export function displaySectionTitle(title) {
  return title === title.toUpperCase()
    ? title.charAt(0) + title.slice(1).toLowerCase()
    : title.charAt(0).toUpperCase() + title.slice(1);
}

/** @param {ArticleBlock} block */
export function blockText(block) {
  return block._type === "block" ? block.children?.map((child) => child.text ?? "").join("") ?? "" : "";
}

/** @param {ArticleBlock[]} body */
export function groupGrandPrix(body) {
  /** @type {Section[]} */
  const sections = [];
  for (const block of body) {
    if (block._type !== "block") {
      if (!sections.length) sections.push({ title: "", blocks: [] });
      sections[sections.length - 1].blocks.push(block);
      continue;
    }
    const text = blockText(block).trim();
    if (!text) continue;
    const previous = sections[sections.length - 1];
    if (block.style === "h2" && /^previous years$/i.test(previous?.title ?? "") && /^\d{4}$/.test(text)) {
      previous.blocks.push(block);
    } else if (block.style === "h2") {
      sections.push({ title: text, blocks: [] });
    } else {
      if (!sections.length) sections.push({ title: "", blocks: [] });
      sections[sections.length - 1].blocks.push(block);
    }
  }
  return sections.filter((section) => section.blocks.length);
}

/** @param {ArticleBlock[]} body */
export function splitGrandPrixYears(body) {
  /** @type {YearGroup[]} */
  const groups = [];
  for (const block of body) {
    if (block._type !== "block") {
      if (!groups.length) groups.push({ year: null, blocks: [] });
      groups[groups.length - 1].blocks.push(block);
      continue;
    }
    /** @type {NonNullable<TextBlock["children"]>} */
    let children = [];
    let part = 0;
    const flush = () => {
      if (!children.some((child) => child.text?.trim())) {
        children = [];
        return;
      }
      if (!groups.length) groups.push({ year: null, blocks: [] });
      groups[groups.length - 1].blocks.push({
        ...block, _key: `${block._key}-${part++}`, children,
      });
      children = [];
    };
    for (const child of block.children ?? []) {
      const year = child.text?.replace(/[\u200B-\u200D\uFEFF]/g, "").trim().match(/^(\d{4})$/);
      if (year && (block.style === "h2" || child.marks?.includes("strong"))) {
        flush();
        groups.push({ year: Number(year[1]), blocks: [] });
      } else {
        children.push(child);
      }
    }
    flush();
  }
  return groups;
}

/** @param {ArticleBlock} block */
export function parseGrandPrixFixture(block) {
  if (block._type !== "block") return null;
  const match = blockText(block).match(/^\s*#(\d+)\s*\|\s*([^|]+)\|\s*([^|]+)\|/);
  if (!match) return null;
  let offset = match[0].length;
  const children = (block.children ?? []).flatMap((child) => {
    const text = child.text ?? "";
    const start = Math.min(offset, text.length);
    offset -= start;
    return start < text.length ? [{ ...child, text: text.slice(start) }] : [];
  });
  return {
    round: match[1], date: match[2].trim(), race: match[3].trim(),
    report: { ...block, children },
  };
}
