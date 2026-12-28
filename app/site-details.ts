import { sanityFetch } from "@/sanity/lib/live";
import { siteDetailsQuery } from "@/sanity/lib/queries";

export async function getSiteDetails() {
  const { data } = await sanityFetch({ query: siteDetailsQuery, stega: false });
  if (!data?.logo?.asset) throw new Error("The published Site details document could not be found or has no logo.");
  return data;
}
