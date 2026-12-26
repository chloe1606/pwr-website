import { clubPageMetadata, SanityClubPage } from "@/app/components/SanityClubPage";

export function generateMetadata() {
  return clubPageMetadata("weeklyRunsPage");
}

export default function WeeklyRuns() {
  return <SanityClubPage id="weeklyRunsPage" />;
}
