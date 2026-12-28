import { EVENTS_ARTICLE_ID } from "@/app/content-links";
import { SanityArticlePage, articlePageMetadata } from "@/app/components/SanityArticlePage";

export function generateMetadata() {
  return articlePageMetadata(EVENTS_ARTICLE_ID);
}

export default function Events() {
  return <SanityArticlePage id={EVENTS_ARTICLE_ID} linkCards />;
}
