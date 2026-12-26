import Link from "next/link";
import { sanityFetch } from "@/sanity/lib/live";
import { siteNavigationQuery } from "@/sanity/lib/queries";
import { resolveNavigation } from "@/app/navigation";
import { SiteNavigation } from "./SiteNavigation";

async function getNavigation() {
  const { data } = await sanityFetch({ query: siteNavigationQuery, stega: false });
  return resolveNavigation(data);
}

export async function MainNavigation() {
  const { navigation } = await getNavigation();
  return <SiteNavigation navigation={navigation} />;
}

export async function FooterNavigation() {
  const { footerLinks } = await getNavigation();
  return footerLinks.map(({ href, label }, index) => <Link key={`${href}-${index}`} href={href}>{label}</Link>);
}
