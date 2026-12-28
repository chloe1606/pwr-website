import type { Metadata } from "next";
import type { SitePageQueryResult } from "@/sanity.types";
import { getSiteDetails } from "@/app/site-details";
import { urlFor } from "@/sanity/lib/image";

type Seo = SitePageQueryResult[number]["seo"];
type SharingImage = NonNullable<NonNullable<Seo>["image"]>;

type PageDetails = {
  title: string;
  absoluteTitle?: boolean;
  seo: Seo;
  fallback?: string | null;
  fallbackImage?: SharingImage | null;
};

export async function pageMetadata(page: PageDetails): Promise<Metadata> {
  return composeMetadata(page, await getSiteDetails());
}

export function composeMetadata({ title, absoluteTitle, seo, fallback, fallbackImage }: PageDetails, site: { clubName: string; description: string }): Metadata {
  const description = seo?.description?.trim() || fallback?.replace(/\s+/g, " ").trim() || site.description;
  // A chosen sharing image is cropped to the standard preview shape; the wide club photo is kept whole.
  const images = seo?.image?.asset
    ? [{ url: urlFor(seo.image).width(1200).height(630).fit("crop").auto("format").url(), width: 1200, height: 630 }]
    : fallbackImage?.asset ? [{ url: urlFor(fallbackImage).width(1200).fit("max").auto("format").url() }] : undefined;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    openGraph: { type: "website", siteName: site.clubName, locale: "en_GB", title, description, images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images },
  };
}
