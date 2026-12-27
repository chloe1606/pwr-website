import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cardColor } from "@/app/card-colors";
import { pageMetadata } from "@/app/page-metadata";
import { sanityFetch } from "@/sanity/lib/live";
import { pageArticleQuery } from "@/sanity/lib/queries";
import { groupEventBody } from "./group-event-body.mjs";
import { StructuredEvents } from "./StructuredEvents";
import { EditorContent } from "./EditorContent";
import { CardLink } from "./CardLink";

async function getArticle(id: string) {
  const { data } = await sanityFetch({ query: pageArticleQuery, params: { id }, stega: false });
  if (!data) throw new Error(`The published Sanity article "${id}" could not be found.`);
  return data;
}

export async function articlePageMetadata(id: string): Promise<Metadata> {
  const article = await getArticle(id);
  return pageMetadata({ title: article.title, seo: article.seo, fallback: article.summary });
}

async function ArticleContent({ id, eyebrow, linkCards }: { id: string; eyebrow: string; linkCards: boolean }) {
  const article = await getArticle(id);

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{article.title}</h1>
          {article.summary && <p>{article.summary}</p>}
        </div>
      </section>
      {linkCards && article.eventSections?.length ? <StructuredEvents article={article} /> : linkCards ? (
        <section className="section wrap sanity-link-cards">
          {groupEventBody(article.body).map((group) => group.kind === "text" ? (
            <div className="knowledge-article editor-content" key={group.blocks[0]._key}><EditorContent body={group.blocks} /></div>
          ) : group.kind === "calendar" ? (
            <aside className="event-calendar" aria-labelledby={`${group.card.key}-heading`} key={group.card.key}>
              <div>
                <h2 id={`${group.card.key}-heading`}>{group.card.title}</h2>
                {group.card.description && <p>{group.card.description}</p>}
              </div>
              <Link className="button button-dark" href={group.card.href}>
                {group.card.linkText} <span aria-hidden="true">▶</span>
              </Link>
            </aside>
          ) : (
            <div className="card-grid event-link-cards" key={group.cards[0].key}>
              {group.cards.map((card) => (
                <article className="feature-card" style={{ backgroundColor: card.tone === "club" ? "#d9e3ce" : card.tone === "external" ? "#e9dccc" : cardColor(card.colorIndex) }} key={card.key}>
                  <h3>{card.title}</h3>
                  {card.description && <p>{card.description}</p>}
                  <CardLink href={card.href} title={card.title} label={card.linkText} />
                </article>
              ))}
            </div>
          ))}
        </section>
      ) : (
        <section className="section wrap content-grid">
          <div className="knowledge-article editor-content"><EditorContent body={article.body} /></div>
        </section>
      )}
    </>
  );
}

export function SanityArticlePage({ id, eyebrow, linkCards = false }: { id: string; eyebrow: string; linkCards?: boolean }) {
  return <Suspense fallback={<p className="section wrap">Loading page…</p>}><ArticleContent id={id} eyebrow={eyebrow} linkCards={linkCards} /></Suspense>;
}
