import { SanityArticlePage, articlePageMetadata } from "@/app/components/SanityArticlePage";

const id = "e539ab0f-1a0f-461c-8f41-ba19d2408c5b";

export function generateMetadata() {
  return articlePageMetadata(id);
}

export default function PettsWood10K() {
  return <SanityArticlePage id={id} eyebrow="A LOCAL FAVOURITE" />;
}
