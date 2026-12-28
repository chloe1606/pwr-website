import Link from "next/link";
import { sanityFetch } from "@/sanity/lib/live";
import { siteNavigationQuery } from "@/sanity/lib/queries";
import { resolveNavigation } from "@/app/navigation";
import { resolveContentLink } from "@/app/content-links";
import { getSiteDetails } from "@/app/site-details";
import { urlFor } from "@/sanity/lib/image";
import { SiteNavigation } from "./SiteNavigation";

async function getNavigation() {
  const { data } = await sanityFetch({ query: siteNavigationQuery, stega: false });
  return resolveNavigation(data);
}

export async function MainNavigation() {
  const [{ navigation }, site] = await Promise.all([getNavigation(), getSiteDetails()]);
  const joinHref = resolveContentLink(site.joinButton.link);
  return <SiteNavigation navigation={navigation}
    brand={{ clubName: site.clubName, firstLine: site.nameFirstLine, secondLine: site.nameSecondLine, logoUrl: urlFor(site.logo).width(200).height(200).fit("fill").auto("format").url() }}
    joinButton={joinHref ? { label: site.joinButton.label, href: joinHref } : null} />;
}

export async function FooterNavigation() {
  const { footerLinks } = await getNavigation();
  return footerLinks.map(({ href, label }, index) => <Link key={`${href}-${index}`} href={href}>{label}</Link>);
}
