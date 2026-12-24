import { PortableText } from "next-sanity";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cachedSanity } from "@/sanity/lib/live";
import { articleQuery } from "@/sanity/lib/queries";

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data: article } = await cachedSanity({ query: articleQuery, params: { slug }, perspective: "published", stega: false });

  if (!article) notFound();

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">KNOWLEDGE BASE</p>
          <h1>{article.title}</h1>
          {article.summary && <p>{article.summary}</p>}
        </div>
      </section>
      <article className="section wrap knowledge-article">
        <PortableText value={article.body} />
        <Link href="/knowledge-base">← Back to knowledge base</Link>
      </article>
    </>
  );
}

export default function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="section wrap">Loading article…</div>}>
      <Article params={params} />
    </Suspense>
  );
}
