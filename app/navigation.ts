import type { SiteNavigationQueryResult } from "@/sanity.types";
import { resolveContentLink, type ContentLink } from "./content-links";

export type NavigationLink = { label: string; href: string };
export type NavigationGroup = { label: string; links: NavigationLink[] };

export function resolveNavigation(data: SiteNavigationQueryResult) {
  if (!data) throw new Error("The published Website navigation document could not be found.");
  function resolve(item: { label: string; link: ContentLink | null }): NavigationLink | null {
    if (!item.label?.trim()) throw new Error("A published navigation label is missing.");
    const href = resolveContentLink(item.link);
    return href ? { label: item.label, href } : null;
  }
  const navigation: (NavigationLink | NavigationGroup)[] = [];
  for (const item of data.items) {
    if (item.kind === "group") {
      if (!item.label?.trim()) throw new Error("A published navigation group label is missing.");
      const links = (item.links ?? []).map(resolve).filter((link) => link !== null);
      if (links.length) navigation.push({ label: item.label, links });
    } else if (item.kind === "link") {
      const link = resolve(item);
      if (link) navigation.push(link);
    } else {
      throw new Error("A published navigation item has an unknown menu type.");
    }
  }
  return { navigation, footerLinks: data.footerLinks.map(resolve).filter((link) => link !== null) };
}
