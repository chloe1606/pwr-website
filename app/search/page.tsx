import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageLabel } from "@/app/components/PageLabel";
import { SearchForm } from "@/app/components/SearchForm";
import { sanityFetch } from "@/sanity/lib/live";
import { homePageQuery, searchArticlesQuery, searchClubPagesQuery, clubContactsQuery, searchSitePagesQuery, searchSectionedClubPagesQuery, searchSectionPagesQuery, knowledgeBasePageQuery } from "@/sanity/lib/queries";
import { EVENTS_ARTICLE_ID, TEN_K_ARTICLE_ID } from "@/app/content-links";
import { sectionPages, sectionPagePath } from "@/app/explore/section-pages";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

type SearchResult = { title: string; href: string; text: string; summary?: string | null };
type ContentSearchBlock = NonNullable<import("@/sanity.types").SearchSitePagesQueryResult[number]["contentText"]>[number];

function contentSearchText(blocks: ContentSearchBlock[] | null) {
  return (blocks ?? []).flatMap((block) => [
    block.title, block.heading, block.alt, block.caption, block.description, block.address, block.text,
    block.image?.alt, block.image?.caption,
    ...(block.cards ?? []).flatMap((card) => [card.title, card.description, card.linkText]),
    ...(block.questions ?? []).flatMap((question) => [question.question, question.answer]),
  ]);
}

function normalise(value: string) {
  return value.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

async function Results({ query }: { query: string }) {
  if (!query) return <p>Enter a word or phrase to search the website.</p>;

  const [{ data: articles }, { data: home }, { data: clubPages }, { data: contacts }, { data: sitePages }, { data: sectionedPages }, { data: indexPages }, { data: knowledgeBase }] = await Promise.all([
    sanityFetch({ query: searchArticlesQuery, stega: false }),
    sanityFetch({ query: homePageQuery, stega: false }),
    sanityFetch({ query: searchClubPagesQuery, stega: false }),
    sanityFetch({ query: clubContactsQuery, stega: false }),
    sanityFetch({ query: searchSitePagesQuery, stega: false }),
    sanityFetch({ query: searchSectionedClubPagesQuery, stega: false }),
    sanityFetch({ query: searchSectionPagesQuery, stega: false }),
    sanityFetch({ query: knowledgeBasePageQuery, stega: false }),
  ]);
  if (!home) throw new Error("The published Sanity homepage could not be found.");
  if (!contacts || clubPages.length !== 2) throw new Error("The published club pages or Club contacts could not be found for website search.");
  if (sectionedPages.length !== 2) throw new Error("The published Beginners and About pages could not be found for website search.");

  if (indexPages.length !== sectionPages.length || !knowledgeBase) throw new Error("The published section pages or Knowledge base heading could not be found for website search.");

  const pages: SearchResult[] = [
    {
      title: "Knowledge base", href: "/knowledge-base", summary: knowledgeBase.introduction,
      text: [knowledgeBase.eyebrow, knowledgeBase.headingFirst, knowledgeBase.headingHighlight].join(" "),
    },
    ...indexPages.flatMap((page) => {
      const href = sectionPagePath(page._id);
      return href ? [{ title: page.title, href, summary: page.introduction, text: page.cards.flatMap((card) => [card.title, card.description]).join(" ") }] : [];
    }),
    ...sectionedPages.map((page) => ({
      title: page._type === "beginnersPage" ? "New to running" : "About the club",
      href: page._type === "beginnersPage" ? "/beginners" : "/about",
      summary: page.hero.introduction,
      text: [page.pageTitle, page.hero.eyebrow, page.hero.headingFirst, page.hero.headingHighlight,
        page.course?.eyebrow, page.course?.heading, page.course?.text,
        page.preparation?.heading, page.preparation?.text, page.preparation?.button.label,
        page.information?.eyebrow, page.information?.heading, page.information?.text, page.information?.link.label,
        page.story?.eyebrow, page.story?.heading, page.story?.text, page.story?.button.label,
        page.contact?.eyebrow, page.contact?.heading, page.contact?.beforeEmail,
        page.contact?.afterEmail, page.contact?.link.label, page._type === "aboutPage" ? contacts.membershipEmail : "",
      ].join(" "),
    })),
    ...sitePages.map((page) => ({
      title: page.title, href: `/pages/${encodeURIComponent(page.slug)}`, summary: page.introduction,
      text: [page.bodyText, ...contentSearchText(page.contentText)].join(" "),
    })),
    ...clubPages.map((page) => ({
      title: page.pageTitle,
      href: page._id === "joiningPage" ? "/join" : "/weekly-runs",
      summary: page.introduction,
      text: [page.headingFirst, page.headingHighlight, page.mainHeading, page.bodyText,
        page.secondaryText, page.asideHeading, page.asideText, page.cardsHeading,
        page.cardsIntroduction, page.primaryLink.label, page.moreLink?.label,
        ...(page.cards ?? []).flatMap((card) => [card.title, card.text]),
        page._id === "joiningPage" ? contacts.membershipEmail : ""].join(" "),
    })),
    {
      title: "Home",
      href: "/",
      summary: home.introduction,
      text: [home.headingFirst, home.headingHighlight, home.headingLast, home.introduction,
        home.primaryLinkText, home.secondaryLinkText, ...home.cards.flatMap((card) => [card.title, card.text, card.linkText])].join(" "),
    },
    ...articles.map((article) => ({
      title: article.title,
      href: article._id === EVENTS_ARTICLE_ID ? "/events"
        : article._id === TEN_K_ARTICLE_ID ? "/petts-wood-10k"
        : `/knowledge-base/${encodeURIComponent(article.slug)}`,
      summary: article.summary,
      text: [article.bodyText, ...contentSearchText(article.contentText), article.eventCalendar?.title, article.eventCalendar?.description, article.eventCalendar?.linkText,
        ...(article.competitionSections ?? []).flatMap((section) => [
          section.heading, section.text, ...contentSearchText(section.contentText),
          ...(section.fixtures ?? []).flatMap((fixture) => [fixture.round, fixture.date, fixture.race, fixture.reportText]),
          ...(section.years ?? []).flatMap((year) => [year.year, year.text, ...contentSearchText(year.contentText)]),
          section.trailingText, ...contentSearchText(section.trailingContent),
        ]),
        ...(article.reportSections ?? []).flatMap((section) => [section.heading, section.year, section.text, ...contentSearchText(section.contentText)]),
        ...(article.recordSections ?? []).flatMap((section) => [
          section.heading, section.text, ...contentSearchText(section.contentText),
          ...(section.results ?? []).flatMap((row) => [row.category, row.name, row.result, row.event, row.date]),
          ...(section.selections ?? []).flatMap((row) => [row.name, row.event, row.competition, row.date]),
        ]),
        ...(article.eventSections ?? []).flatMap((section) => [
          section.heading, section.introduction, ...section.cards.flatMap((card) => [card.title, card.description, card.linkText]),
        ])].join(" "),
    })),
  ];
  const terms = normalise(query).split(/\s+/);
  const results = pages.filter((page) => {
    const text = normalise(`${page.title} ${page.summary ?? ""} ${page.text}`);
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => {
    const aTitle = normalise(a.title).includes(normalise(query)) ? 0 : 1;
    const bTitle = normalise(b.title).includes(normalise(query)) ? 0 : 1;
    return aTitle - bTitle || a.title.localeCompare(b.title);
  });

  if (results.length === 0) return <p>No results found for “{query}”. Try different search terms.</p>;

  return (
    <>
      <p>{results.length} {results.length === 1 ? "result" : "results"} for “{query}”</p>
      <ul className="search-results">
        {results.map((result) => (
          <li key={result.href}>
            <h2><Link href={result.href}>{result.title}</Link></h2>
            {result.summary && <p>{result.summary}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}

async function SearchContent({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = (typeof params.q === "string" ? params.q : params.q?.[0] ?? "").trim().slice(0, 120);

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <PageLabel />
          <h1>Search</h1>
          <p>Find pages and articles across the website.</p>
        </div>
      </section>
      <section className="section wrap search-page">
        <SearchForm id="page-search" defaultValue={query} />
        <Results query={query} />
      </section>
    </>
  );
}

export default function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return <Suspense fallback={<p className="section wrap">Searching...</p>}><SearchContent searchParams={searchParams} /></Suspense>;
}
