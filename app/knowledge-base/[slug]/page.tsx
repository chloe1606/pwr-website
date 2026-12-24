import { PortableText } from "next-sanity";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cachedSanity } from "@/sanity/lib/live";
import { articleQuery } from "@/sanity/lib/queries";
import type { ArticleQueryResult } from "@/sanity.types";
import { groupReports } from "./group-reports.mjs";

function ReportsArchive({ body }: { body: NonNullable<ArticleQueryResult>["body"] }) {
  const groups = groupReports(body);
  const latestYear = Math.max(0, ...groups.map((group) => group.kind === "year" ? group.year : 0));

  return groups.map((group) => {
    const content = <PortableText value={group.blocks} />;
    if (group.kind === "text" || group.year === latestYear) {
      return <div key={group.blocks[0]._key}>{content}</div>;
    }
    return (
      <details className="reports-year" key={group.blocks[0]._key}>
        <summary>{group.year} meetings and reports <span aria-hidden="true">▶</span></summary>
        <div className="reports-year-content">{content}</div>
      </details>
    );
  });
}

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
      <article className={`section wrap knowledge-article${slug === "reports-to-members" ? " reports-archive" : ""}`}>
        {slug === "reports-to-members" ? <ReportsArchive body={article.body} /> : <PortableText value={article.body} />}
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
