import type { Metadata } from "next";
import Link from "next/link";
import { PortableText } from "next-sanity";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/live";
import { clubInfoPageQuery } from "@/sanity/lib/queries";
import { pageMetadata } from "@/app/page-metadata";
import { getClubContacts, MembershipContact } from "./ClubContacts";

type PageId = "weeklyRunsPage" | "joiningPage";
const cardColors = ["sage", "peach", "yellow"];

async function getPage(id: PageId) {
  const { data } = await sanityFetch({ query: clubInfoPageQuery, params: { id }, stega: false });
  if (!data) throw new Error(`The published Sanity document "${id}" could not be found.`);
  return data;
}

function pageLink(href: string) {
  if (!/^(\/(?!\/)|https:\/\/)/.test(href)) throw new Error("A published club page link must be a website path or HTTPS URL.");
  return href;
}

export async function clubPageMetadata(id: PageId): Promise<Metadata> {
  const page = await getPage(id);
  return pageMetadata({ title: page.pageTitle, seo: page.seo, fallback: page.introduction });
}

async function Content({ id }: { id: PageId }) {
  const page = await getPage(id);
  const href = page.primaryLink.href?.trim();
  const primaryHref = href ? pageLink(href) : (await getClubContacts()).trialHref;
  if (page.cards?.length && !page.cardsHeading) throw new Error(`The published "${id}" training cards need a section heading.`);

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.headingFirst}<br /><em>{page.headingHighlight}</em></h1>
          <p>{page.introduction}</p>
        </div>
      </section>
      <section className="section wrap content-grid">
        <div>
          <p className="eyebrow">{page.mainEyebrow}</p>
          <h2 id={id === "joiningPage" ? "your-first-tuesday" : undefined}>{page.mainHeading}</h2>
          <PortableText value={page.mainBody} />
          <Link className="button button-dark" href={primaryHref}>{page.primaryLink.label}</Link>
          {page.secondaryBody && <PortableText value={page.secondaryBody} />}
        </div>
        <aside className="info-box">
          <p className="eyebrow">{page.asideEyebrow}</p>
          <h3>{page.asideHeading}</h3>
          <PortableText value={page.asideBody} />
          {id === "joiningPage" && <p><MembershipContact /></p>}
        </aside>
      </section>
      {!!page.cards?.length && (
        <section className="section wrap training-options">
          <div className="section-heading">
            <div>{page.cardsEyebrow && <p className="eyebrow">{page.cardsEyebrow}</p>}<h2>{page.cardsHeading}</h2></div>
            {page.cardsIntroduction && <p>{page.cardsIntroduction}</p>}
          </div>
          <div className="card-grid">
            {page.cards.map((card, index) => (
              <article className={`feature-card ${cardColors[index % cardColors.length]}`} key={card._key}>
                <h3>{card.title}</h3><p>{card.text}</p>
              </article>
            ))}
          </div>
          {page.moreLink && <p className="training-more"><Link href={pageLink(page.moreLink.href)}>{page.moreLink.label} <span aria-hidden="true">▶</span></Link></p>}
        </section>
      )}
    </>
  );
}

export function SanityClubPage({ id }: { id: PageId }) {
  return <Suspense fallback={<p className="section wrap">Loading page…</p>}><Content id={id} /></Suspense>;
}
