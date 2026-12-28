// Querying with "sanityFetch" will keep content automatically updated
// Before using it, import and render "<SanityLive />" in your layout, see
// https://github.com/sanity-io/next-sanity#live-content-api for more information.
import { revalidateTag } from "next/cache";
import { draftMode } from "next/headers";
import type { ClientReturn, QueryParams } from "next-sanity";
import { defineLive, parseTags } from "next-sanity/live";
import { client } from './client'
import { getPreviewClient } from "./preview";

const { sanityFetch: publishedFetch, SanityLive } = defineLive({
  client,
  serverToken: false,
  browserToken: false,
  strict: true,
});

export { SanityLive };

export async function sanityFetch<const QueryString extends string>(options: {
  query: QueryString;
  params?: QueryParams;
  stega?: false;
}) {
  if (!(await draftMode()).isEnabled) {
    return publishedFetch({ ...options, perspective: "published", stega: false });
  }
  const data = await getPreviewClient().fetch<ClientReturn<QueryString, unknown>>(
    options.query, options.params ?? {}, { perspective: "drafts", stega: false, cache: "no-store" },
  );
  return { data, sourceMap: null, tags: [] };
}

export async function revalidateSanityTags(unsafeTags: unknown): Promise<"refresh"> {
  "use server";
  const { tags } = parseTags(unsafeTags);
  // A live refresh must not regenerate the page from stale fetch data.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
  console.log(`<SanityLive /> revalidated tags: ${tags.join(", ")} with immediate expiry`);
  return "refresh";
}
