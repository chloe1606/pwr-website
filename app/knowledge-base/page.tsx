import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { cachedSanity } from "@/sanity/lib/live";
import { articlesQuery } from "@/sanity/lib/queries";
import { cardColor } from "@/app/card-colors";

export const metadata: Metadata = { title: "Knowledge base" };

async function Articles() {
  const { data: articles } = await cachedSanity({ query: articlesQuery, perspective: "published", stega: false });

  if (articles.length === 0) {
    return <p>There are no articles yet. Check back soon.</p>;
  }

  return (
    <div className="card-grid">
      {articles.map((article, index) => (
        <article className="feature-card" style={{ backgroundColor: cardColor(index) }} key={article._id}>
          <h3>{article.title}</h3>
          {article.summary && <p>{article.summary}</p>}
          <Link className="card-link" href={`/knowledge-base/${encodeURIComponent(article.slug)}`}>
            Read article <span aria-hidden="true">▶</span>
          </Link>
        </article>
      ))}
    </div>
  );
}

export default function KnowledgeBase() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">KNOWLEDGE BASE</p>
          <h1>Helpful information<br /><em>for runners.</em></h1>
          <p>Explore articles and advice from Petts Wood Runners.</p>
        </div>
      </section>
      <section className="section wrap">
        <Suspense fallback={<p>Loading articles…</p>}>
          <Articles />
        </Suspense>
      </section>
    </>
  );
}
