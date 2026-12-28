import { TEN_K_ARTICLE_ID } from "@/app/content-links";
import { SanityArticlePage, articlePageMetadata } from "@/app/components/SanityArticlePage";

export function generateMetadata() {
  return articlePageMetadata(TEN_K_ARTICLE_ID);
}

export default function PettsWood10K() {
  return <SanityArticlePage id={TEN_K_ARTICLE_ID} />;
}
