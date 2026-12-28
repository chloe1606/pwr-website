import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { SectionPageQueryResult } from "@/sanity.types";
import { cardColor } from "@/app/card-colors";
import { resolveContentLink } from "@/app/content-links";
import { PageLabel } from "@/app/components/PageLabel";
import { CardLink } from "@/app/components/CardLink";
import { pageMetadata } from "@/app/page-metadata";
import { sanityFetch } from "@/sanity/lib/live";
import { sectionPageQuery } from "@/sanity/lib/queries";
import { sectionPages } from "../section-pages";

export function generateStaticParams() {
  return sectionPages.map(({ slug }) => ({ section: slug }));
}

async function getSection(params: Promise<{ section: string }>) {
  const { section } = await params;
  const id = sectionPages.find(({ slug }) => slug === section)?.id;
  if (!id) return null;
  const { data } = await sanityFetch({ query: sectionPageQuery, params: { id }, stega: false });
  if (!data) throw new Error(`The published section page "${id}" could not be found.`);
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const page = await getSection(params);
  return page ? pageMetadata({ title: page.title, seo: page.seo, fallback: page.introduction }) : {};
}

function SectionContent({ page }: { page: NonNullable<SectionPageQueryResult> }) {
  const cards = page.cards.flatMap((card) => {
    const href = resolveContentLink(card.link);
    return href ? [{ ...card, href }] : [];
  });
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <PageLabel text={page.eyebrow} />
          <h1>{page.title}</h1>
          <p>{page.introduction}</p>
        </div>
      </section>
      <section className="section wrap">
        <div className="card-grid">
          {cards.map((card, index) => (
            <article className="feature-card" style={{ backgroundColor: cardColor(index) }} key={card._key}>
              <h3>{card.title}</h3>
              {card.description && <p>{card.description}</p>}
              <CardLink href={card.href} title={card.title} />
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

async function Section({ params }: { params: Promise<{ section: string }> }) {
  const page = await getSection(params);
  if (!page) notFound();
  return <SectionContent page={page} />;
}

export default function ExploreSection({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={<p className="section wrap">Loading page…</p>}><Section params={params} /></Suspense>;
}
