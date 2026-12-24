import { PortableText } from "next-sanity";
import { Suspense } from "react";
import { cachedSanity } from "@/sanity/lib/live";
import { pageArticleQuery } from "@/sanity/lib/queries";

async function ArticleContent({ id, eyebrow }: { id: string; eyebrow: string }) {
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
      <section className="section wrap content-grid">
        <div className="knowledge-article"><PortableText value={article.body} /></div>
      </section>
    </>
  );
}

export function SanityArticlePage({ id, eyebrow }: { id: string; eyebrow: string }) {
  return <Suspense fallback={<p className="section wrap">Loading page…</p>}><ArticleContent id={id} eyebrow={eyebrow} /></Suspense>;
}
