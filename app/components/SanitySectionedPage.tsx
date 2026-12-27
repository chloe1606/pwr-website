import type { Metadata } from "next";
import Link from "next/link";
import { PortableText } from "next-sanity";
import { Suspense } from "react";
import type { SectionedClubPageQueryResult } from "@/sanity.types";
import { sanityFetch } from "@/sanity/lib/live";
import { sectionedClubPageQuery } from "@/sanity/lib/queries";
import { pageMetadata } from "@/app/page-metadata";
import { MembershipContact } from "./ClubContacts";

type PageId = "beginnersPage" | "aboutPage";
type Page = NonNullable<SectionedClubPageQueryResult>;

function checkedLink(href: string) {
  if (!/^(\/(?!\/)|https:\/\/[^\s]+$|mailto:[^\s]+$)/.test(href)) {
    throw new Error("A published page link must be a website path, HTTPS address or mailto: link.");
  }
  return href;
}

async function getPage(id: PageId) {
  const { data } = await sanityFetch({ query: sectionedClubPageQuery, params: { id }, stega: false });
  if (!data || data._type !== id || !data.hero) throw new Error(`The published Sanity page "${id}" could not be found or is incomplete.`);
  return data;
}

export async function sectionedPageMetadata(id: PageId): Promise<Metadata> {
  const page = await getPage(id);
  return pageMetadata({ title: page.pageTitle, seo: page.seo, fallback: page.hero.introduction });
}

export function SectionedPageContent({ page }: { page: Page }) {
  return (
    <>
      <section className="page-hero"><div className="wrap"><p className="eyebrow">{page.hero.eyebrow}</p><h1>{page.hero.headingFirst}<br /><em>{page.hero.headingHighlight}</em></h1><p>{page.hero.introduction}</p></div></section>
      <section className="section wrap content-grid">
        <div>
          {page._type === "beginnersPage" ? (
            <>
              <p className="eyebrow">{page.course.eyebrow}</p>
              <h2 id="course-information">{page.course.heading}</h2>
              <PortableText value={page.course.body} />
              <h3>{page.preparation.heading}</h3>
              <PortableText value={page.preparation.body} />
              <a className="button button-dark" href={checkedLink(page.preparation.button.href)}>{page.preparation.button.label}</a>
            </>
          ) : (
            <>
              <p className="eyebrow">{page.story.eyebrow}</p>
              <h2>{page.story.heading}</h2>
              <PortableText value={page.story.body} />
              <Link className="button button-dark" href={checkedLink(page.story.button.href)}>{page.story.button.label}</Link>
            </>
          )}
        </div>
        {page._type === "beginnersPage" ? (
          <aside className="info-box">
            <p className="eyebrow">{page.information.eyebrow}</p>
            <h3>{page.information.heading}</h3>
            <PortableText value={page.information.body} />
            <p><a href={checkedLink(page.information.link.href)}>{page.information.link.label} <span aria-hidden="true">▶</span></a></p>
          </aside>
        ) : (
          <aside className="info-box">
            <p className="eyebrow">{page.contact.eyebrow}</p>
            <h3>{page.contact.heading}</h3>
            <p>{page.contact.beforeEmail.trimEnd()}{" "}<Suspense fallback={<span>Loading contact…</span>}><MembershipContact /></Suspense>{page.contact.afterEmail}</p>
            <p><Link href={checkedLink(page.contact.link.href)}>{page.contact.link.label} <span aria-hidden="true">▶</span></Link></p>
          </aside>
        )}
      </section>
    </>
  );
}

async function Content({ id }: { id: PageId }) {
  return <SectionedPageContent page={await getPage(id)} />;
}

export function SanitySectionedPage({ id }: { id: PageId }) {
  return <Suspense fallback={<p className="section wrap">Loading page…</p>}><Content id={id} /></Suspense>;
}
