import { SanitySectionedPage, sectionedPageMetadata } from "@/app/components/SanitySectionedPage";

export async function generateMetadata() {
  return sectionedPageMetadata("beginnersPage");
}

export default function Beginners() {
  return <SanitySectionedPage id="beginnersPage" />;
}
