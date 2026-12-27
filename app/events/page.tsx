import { SanityArticlePage, articlePageMetadata } from "@/app/components/SanityArticlePage";

const id = "8ebc0ada-a3cf-4c27-9c00-fa7b28159902";

export function generateMetadata() {
  return articlePageMetadata(id);
}

export default function Events() {
  return <SanityArticlePage id={id} eyebrow="FOR CLUB MEMBERS" linkCards />;
}
