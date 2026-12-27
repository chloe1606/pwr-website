// Fixed resource pages. Their wording and cards are edited in Sanity; only addresses live here.
export const sectionPages = [
  { id: "sectionPage-member-information", slug: "member-information", title: "Member information" },
  { id: "sectionPage-kit-and-perks", slug: "kit-and-perks", title: "Club kit and perks" },
  { id: "sectionPage-safety-and-guidance", slug: "safety-and-guidance", title: "Safety and leaders’ guidance" },
  { id: "sectionPage-records-and-awards", slug: "records-and-awards", title: "Records and awards" },
  { id: "sectionPage-club-documents", slug: "club-documents", title: "Club documents" },
] as const;

export function sectionPagePath(id: string): string | null {
  const page = sectionPages.find((item) => item.id === id);
  return page ? `/explore/${page.slug}` : null;
}
