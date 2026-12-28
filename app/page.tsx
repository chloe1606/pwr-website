import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { createImageUrlBuilder } from "@sanity/image-url";
import { client } from "@/sanity/lib/client";
import { sanityFetch } from "@/sanity/lib/live";
import { homePageQuery } from "@/sanity/lib/queries";
import { CardLink } from "@/app/components/CardLink";
import { resolveContentLink } from "@/app/content-links";
import { pageMetadata } from "@/app/page-metadata";
import { getSiteDetails } from "@/app/site-details";

const imageBuilder = createImageUrlBuilder(client);
const cardColors = ["sage", "peach", "yellow"];

async function getHome() {
  return (await sanityFetch({ query: homePageQuery, stega: false })).data;
}

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHome();
  if (!home) return {};
  return pageMetadata({ title: (await getSiteDetails()).homeTitle, absoluteTitle: true, seo: home.seo, fallback: home.introduction, fallbackImage: home.photo });
}

async function HomeContent() {
  const home = await getHome();
  const dimensions = home?.photo?.asset?.metadata?.dimensions;

  if (!home || !home.photo?.asset || !dimensions || !home.photo.alt || home.cards?.length !== 3) {
    throw new Error("The published Homepage document is missing required content or a club photo.");
  }

  const crop = home.photo.crop;
  const width = Math.max(1, Math.round(dimensions.width * (1 - (crop?.left ?? 0) - (crop?.right ?? 0))));
  const height = Math.max(1, Math.round(dimensions.height * (1 - (crop?.top ?? 0) - (crop?.bottom ?? 0))));
  const photoUrl = imageBuilder.image(home.photo).width(1600).fit("max").auto("format").url();
  const headingHighlight = home.headingHighlight?.trim();
  const headingLast = home.headingLast?.trim();
  const primaryHref = resolveContentLink(home.primaryLink);
  const secondaryHref = resolveContentLink(home.secondaryLink);

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="hero-grid">
            <div className="hero-copy">
              <h1>
                {home.headingFirst}
                {headingHighlight && <><br /><em>{headingHighlight}</em></>}
                {headingLast && <><br />{headingLast}</>}
              </h1>
              <p className="hero-intro">{home.introduction}</p>
              <div className="actions">{primaryHref && <Link className="button button-dark" href={primaryHref}>{home.primaryLinkText}</Link>}{secondaryHref && <Link className="text-link" href={secondaryHref}>{home.secondaryLinkText} <span aria-hidden="true">▶</span></Link>}</div>
            </div>
          </div>
          <Image className="home-photo" src={photoUrl} alt={home.photo.alt} width={width} height={height} sizes="(max-width: 700px) calc(100vw - 2rem), (max-width: 1368px) calc(100vw - 3rem), 1320px" priority />
        </div>
      </section>

      <section className="section wrap">
        <div className="card-grid">{home.cards.map((card, index) => <article className={`feature-card ${cardColors[index]}`} key={card._key}><h3>{card.title}</h3><p>{card.text}</p><CardLink href={card.href} title={card.title} label={card.linkText} /></article>)}</div>
      </section>
    </>
  );
}

export default function Home() {
  return <Suspense fallback={<p className="wrap">Loading homepage…</p>}><HomeContent /></Suspense>;
}
