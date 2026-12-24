import { PortableText } from "next-sanity";
import Link from "next/link";
import { Suspense } from "react";
import { cardColor } from "@/app/card-colors";
import { cachedSanity } from "@/sanity/lib/live";
import { pageArticleQuery } from "@/sanity/lib/queries";
import type { PageArticleQueryResult } from "@/sanity.types";

type ArticleBlock = NonNullable<PageArticleQueryResult>["body"][number];
type Card = { key: string; title: string; href: string; colorIndex: number };
type BodyGroup = { kind: "text"; blocks: ArticleBlock[] } | { kind: "cards"; cards: Card[] };

function groupEventBody(body: ArticleBlock[]): BodyGroup[] {
  const groups: BodyGroup[] = [];
  let colorIndex = 0;

  for (const block of body) {
    const child = block.children?.length === 1 ? block.children[0] : undefined;
    const mark = child?.marks?.length === 1 ? child.marks[0] : undefined;
    const link = block.markDefs?.find((definition) => definition._key === mark);
    const title = child?.text?.trim();
    const isCard = (block.style === "normal" || !block.style) &&
      (!block.level || block.level === 1) && title && link?.href;
    const last = groups[groups.length - 1];

    if (isCard && title && link?.href) {
      const card = { key: block._key, title, href: link.href, colorIndex: colorIndex++ };
      if (last?.kind === "cards") last.cards.push(card);
      else groups.push({ kind: "cards", cards: [card] });
    } else if (last?.kind === "text") {
      last.blocks.push(block);
    } else {
      groups.push({ kind: "text", blocks: [block] });
    }
  }

  return groups;
}

async function ArticleContent({ id, eyebrow, linkCards }: { id: string; eyebrow: string; linkCards: boolean }) {
  const { data: article } = await cachedSanity({ query: pageArticleQuery, params: { id }, perspective: "published", stega: false });

  if (!article) {
    throw new Error(`The published Sanity article "${id}" could not be found.`);
  }

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{article.title}</h1>
          {article.summary && <p>{article.summary}</p>}
        </div>
      </section>
      {linkCards ? (
        <section className="section wrap">
          {groupEventBody(article.body).map((group) => group.kind === "text" ? (
            <div className="knowledge-article" key={group.blocks[0]._key}><PortableText value={group.blocks} /></div>
          ) : (
            <div className="card-grid event-link-cards" key={group.cards[0].key}>
              {group.cards.map((card) => (
                <article className="feature-card" style={{ backgroundColor: cardColor(card.colorIndex) }} key={card.key}>
                  <h3>{card.title}</h3>
                  <Link className="card-link" href={card.href}>Read more <span aria-hidden="true">▶</span></Link>
                </article>
              ))}
            </div>
          ))}
        </section>
      ) : (
        <section className="section wrap content-grid">
          <div className="knowledge-article"><PortableText value={article.body} /></div>
        </section>
      )}
    </>
  );
}

export function SanityArticlePage({ id, eyebrow, linkCards = false }: { id: string; eyebrow: string; linkCards?: boolean }) {
  return <Suspense fallback={<p className="section wrap">Loading page…</p>}><ArticleContent id={id} eyebrow={eyebrow} linkCards={linkCards} /></Suspense>;
}
