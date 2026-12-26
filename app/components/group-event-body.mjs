// @ts-check

/** @typedef {NonNullable<import("../../sanity.types").PageArticleQueryResult>["body"][number]} ArticleBlock */
/** @typedef {{ key: string, title: string, description: string, linkText: string, href: string, colorIndex: number, tone: "club" | "external" | undefined }} Card */
/** @typedef {{ kind: "text", blocks: ArticleBlock[] } | { kind: "cards", cards: Card[] } | { kind: "calendar", card: Card }} BodyGroup */

/** @param {ArticleBlock[]} body */
export function groupEventBody(body) {
  /** @type {BodyGroup[]} */
  const groups = [];
  /** @type {Card["tone"]} */
  let tone;
  let colorIndex = 0;

  for (const block of body) {
    const last = groups.at(-1);
    if (block._type !== "block") {
      if (last?.kind === "text") last.blocks.push(block);
      else groups.push({ kind: "text", blocks: [block] });
      continue;
    }
    const children = block.children ?? [];
    const text = children.map((child) => child.text ?? "").join("").trim();
    if (["h2", "h3", "h4"].includes(block.style ?? "")) {
      if (/^Club races & challenges$/i.test(text)) tone = "club";
      else if (/^Races & leagues$/i.test(text)) tone = "external";
    }
    const child = children.at(-1);
    const mark = child?.marks?.length === 1 ? child.marks[0] : undefined;
    const link = block.markDefs?.find((definition) => definition._key === mark);
    const structured = children.length >= 3 &&
      children[0].marks?.length === 1 && children[0].marks[0] === "strong" &&
      children.slice(1, -1).every((span) => !span.marks?.length);
    const title = (structured ? children[0] : child)?.text?.trim();
    const isCard = (block.style === "normal" || !block.style) &&
      (!block.level || block.level === 1) && (children.length === 1 || structured);

    if (isCard && title && link?.href && child?.text?.trim()) {
      const card = {
        key: block._key, title, href: link.href, colorIndex: colorIndex++, tone,
        description: structured ? children.slice(1, -1).map((span) => span.text ?? "").join("").trim() : "",
        linkText: structured ? child.text.trim() : "Read more",
      };
      if (card.href === "/knowledge-base/calendar") groups.push({ kind: "calendar", card });
      else if (last?.kind === "cards") last.cards.push(card);
      else groups.push({ kind: "cards", cards: [card] });
    } else if (last?.kind === "text") {
      last.blocks.push(block);
    } else {
      groups.push({ kind: "text", blocks: [block] });
    }
  }
  return groups;
}
