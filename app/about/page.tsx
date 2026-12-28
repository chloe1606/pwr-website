import { SanitySectionedPage, sectionedPageMetadata } from "@/app/components/SanitySectionedPage";

export async function generateMetadata() {
  return sectionedPageMetadata("aboutPage");
}

export default function About() {
  return <SanitySectionedPage id="aboutPage" />;
}
