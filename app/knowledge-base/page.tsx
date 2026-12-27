import type { Metadata } from "next";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/live";
import { articlesQuery, knowledgeBasePageQuery } from "@/sanity/lib/queries";
import { cardColor } from "@/app/card-colors";
import { CardLink } from "@/app/components/CardLink";
import { pageMetadata } from "@/app/page-metadata";

async function getPage() {
  const { data } = await sanityFetch({ query: knowledgeBasePageQuery, stega: false });
  if (!data) throw new Error("The published Knowledge base heading could not be found.");
  return data;
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage();
  return pageMetadata({ title: "Knowledge base", seo: page.seo, fallback: page.introduction });
}

async function Heading() {
  const page = await getPage();
  return (
    <section className="page-hero">
      <div className="wrap">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.headingFirst}{page.headingHighlight && <><br /><em>{page.headingHighlight}</em></>}</h1>
        <p>{page.introduction}</p>
      </div>
    </section>
  );
}

async function Articles() {
  const { data: articles } = await sanityFetch({ query: articlesQuery, stega: false });

  if (articles.length === 0) {
    return <p>There are no articles yet. Check back soon.</p>;
  }

  return (
    <div className="card-grid">
      {articles.map((article, index) => (
        <article className="feature-card" style={{ backgroundColor: cardColor(index % 6) }} key={article._id}>
          <h3>{article.title}</h3>
          {article.summary && <p>{article.summary}</p>}
          <CardLink href={`/knowledge-base/${encodeURIComponent(article.slug)}`} title={article.title} label="Read" />
        </article>
      ))}
    </div>
  );
}

export default function KnowledgeBase() {
  return (
    <>
      <Suspense fallback={<p className="section wrap">Loading page…</p>}><Heading /></Suspense>
      <section className="section wrap">
        <Suspense fallback={<p>Loading articles…</p>}>
          <Articles />
        </Suspense>
      </section>
    </>
  );
}
