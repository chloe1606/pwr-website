import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/live";
import { sitePageQuery } from "@/sanity/lib/queries";
import { EditorContent } from "@/app/components/EditorContent";
import { selectSitePage } from "./select-site-page";

async function getPage(slug: string) {
  const { data } = await sanityFetch({ query: sitePageQuery, params: { slug }, stega: false });
  return selectSitePage(data, slug);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPage(slug);
  if (!result) return {};
  return { title: result.page.title, description: result.page.introduction, alternates: { canonical: `/pages/${encodeURIComponent(result.page.slug)}` } };
}

async function PageContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getPage(slug);
  if (!result) notFound();
  if (result.redirect) permanentRedirect(result.redirect);
  const { page } = result;
  return (
    <>
      <section className="page-hero"><div className="wrap">
        <p className="eyebrow">PETTS WOOD RUNNERS</p>
        <h1>{page.title}</h1>
        {page.introduction && <p>{page.introduction}</p>}
      </div></section>
      <article className="section wrap knowledge-article editor-content"><EditorContent body={page.body} /></article>
    </>
  );
}

export default function SitePage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<p className="section wrap">Loading page…</p>}><PageContent params={params} /></Suspense>;
}
