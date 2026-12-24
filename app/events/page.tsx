import type { Metadata } from "next";
import { SanityArticlePage } from "@/app/components/SanityArticlePage";

export const metadata: Metadata = { title: "Member events" };

export default function Events() {
  return <SanityArticlePage id="8ebc0ada-a3cf-4c27-9c00-fa7b28159902" eyebrow="FOR CLUB MEMBERS" linkCards />;
}
