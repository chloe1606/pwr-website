import type { SitePageQueryResult } from "@/sanity.types";

export function selectSitePage(pages: SitePageQueryResult, slug: string) {
  if (pages.length > 1) throw new Error(`More than one published page uses the address "${slug}".`);
  const page = pages[0];
  if (!page) return null;
  if (!page.slug) throw new Error("A published website page is missing its current address.");
  return { page, redirect: page.slug === slug ? null : `/pages/${encodeURIComponent(page.slug)}` };
}
