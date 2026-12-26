import { clubPageMetadata, SanityClubPage } from "@/app/components/SanityClubPage";

export function generateMetadata() {
  return clubPageMetadata("joiningPage");
}

export default function Join() {
  return <SanityClubPage id="joiningPage" />;
}
