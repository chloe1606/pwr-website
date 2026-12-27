import type { Metadata } from "next";
import { mapEmbedUrl } from "@/app/embed-links";
import { pageMetadata } from "@/app/page-metadata";
import { EditorContent } from "@/app/components/EditorContent";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/live";
import { articleQuery } from "@/sanity/lib/queries";
import type { ArticleQueryResult } from "@/sanity.types";
import { groupReports } from "./group-reports.mjs";
import { GrandPrixArticle } from "./GrandPrixArticle";
import { StructuredCompetition, StructuredReports } from "./StructuredArticles";
import { ClubAwardsArticle, ClubRecordsArticle } from "./RecognitionArticle";

function ReportsArchive({ body }: { body: NonNullable<ArticleQueryResult>["body"] }) {
  const groups = groupReports(body);
  const latestYear = Math.max(0, ...groups.map((group) => group.kind === "year" ? group.year : 0));

  return groups.map((group) => {
    const content = <EditorContent body={group.blocks} />;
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

async function getArticle(slug: string) {
  return (await sanityFetch({ query: articleQuery, params: { slug }, stega: false })).data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const article = await getArticle((await params).slug);
  return article ? pageMetadata({ title: article.title, seo: article.seo, fallback: article.summary }) : {};
}

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) notFound();

  const isGrandPrix = /^grand-prix(?:-\d{4})?$/.test(slug);
  const isCompetition = isGrandPrix || Boolean(article.competitionSections?.length);
  const mapAddress = article.mapAddress?.trim();
  const mapDirectionsUrl = article.mapDirectionsUrl?.trim();
  if (slug === "location") {
    if (!mapAddress || !mapDirectionsUrl) {
      throw new Error('The published "Where we meet" article needs a map address and Google Maps directions link.');
    }
    if (new URL(mapDirectionsUrl).protocol !== "https:") {
      throw new Error('The published "Where we meet" directions link must use HTTPS.');
    }
  }

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">KNOWLEDGE BASE</p>
          <h1>{article.title}</h1>
          {article.summary && <p>{article.summary}</p>}
        </div>
      </section>
      <article className={`section wrap knowledge-article editor-content${slug === "reports-to-members" ? " reports-archive" : ""}${slug === "location" ? " location-article" : ""}${isCompetition ? " grand-prix-article" : ""}${slug === "committee" ? " committee-article" : ""}${slug === "club-records" || slug === "club-awards" ? " recognition-article" : ""}`}>
        {slug === "location" && mapAddress && mapDirectionsUrl ? (
          <div className="location-layout">
            <div className="location-copy"><EditorContent body={article.body} /></div>
            <aside className="location-map" aria-labelledby="location-map-heading">
              <h2 id="location-map-heading">Find us on the map</h2>
              <p>The map shows our meeting location. See the directions alongside it for entrance information.</p>
              <iframe
                title={`Google Map of ${mapAddress}`}
                src={mapEmbedUrl(mapAddress)}
                width="600"
                height="360"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              <a className="button button-dark" href={mapDirectionsUrl}>
                Get directions in Google Maps <span aria-hidden="true">▶</span>
              </a>
              <p className="location-map-note">Map provided by Google. You can also use the directions link if the map does not load.</p>
            </aside>
          </div>
        ) : slug === "club-records" ? <ClubRecordsArticle body={article.body} />
          : slug === "club-awards" ? <ClubAwardsArticle body={article.body} />
          : article.competitionSections?.length ? <StructuredCompetition sections={article.competitionSections} name={isGrandPrix ? "Grand Prix" : "Yacht Races"} />
          : article.reportSections?.length ? <StructuredReports sections={article.reportSections} />
          : slug === "reports-to-members" ? <ReportsArchive body={article.body} />
          : isGrandPrix ? <GrandPrixArticle body={article.body} /> : <EditorContent body={article.body} />}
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
