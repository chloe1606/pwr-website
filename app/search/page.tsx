import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SearchForm } from "@/app/components/SearchForm";
import { sanityFetch } from "@/sanity/lib/live";
import { homePageQuery, searchArticlesQuery, searchClubPagesQuery, clubContactsQuery } from "@/sanity/lib/queries";
import { staticPages } from "./static-pages";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

type SearchResult = { title: string; href: string; text: string; summary?: string | null };

function normalise(value: string) {
  return value.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

async function Results({ query }: { query: string }) {
  if (!query) return <p>Enter a word or phrase to search the website.</p>;

  const [{ data: articles }, { data: home }, { data: clubPages }, { data: contacts }] = await Promise.all([
    sanityFetch({ query: searchArticlesQuery, perspective: "published", stega: false }),
    sanityFetch({ query: homePageQuery, perspective: "published", stega: false }),
    sanityFetch({ query: searchClubPagesQuery, perspective: "published", stega: false }),
    sanityFetch({ query: clubContactsQuery, perspective: "published", stega: false }),
  ]);
  if (!home) throw new Error("The published Sanity homepage could not be found.");
  if (!contacts || clubPages.length !== 2) throw new Error("The published club pages or Club contacts could not be found for website search.");

  const pages: SearchResult[] = [
    ...staticPages,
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
      href: article._id === "8ebc0ada-a3cf-4c27-9c00-fa7b28159902" ? "/events"
        : article._id === "e539ab0f-1a0f-461c-8f41-ba19d2408c5b" ? "/petts-wood-10k"
        : `/knowledge-base/${encodeURIComponent(article.slug)}`,
      summary: article.summary,
      text: article.bodyText ?? "",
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
          <p className="eyebrow">PETTS WOOD RUNNERS</p>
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
