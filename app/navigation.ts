export type NavigationLink = { label: string; href: string };
export type NavigationGroup = { label: string; links: NavigationLink[] };

export const navigation: (NavigationLink | NavigationGroup)[] = [
  { label: "Home", href: "/" },
  {
    label: "Run with us",
    links: [
      { label: "Weekly runs", href: "/weekly-runs" },
      { label: "New to running", href: "/beginners" },
      { label: "Where we meet", href: "/knowledge-base/location" },
      { label: "Join the club", href: "/join" },
    ],
  },
  {
    label: "Club events",
    links: [
      { label: "Member events", href: "/events" },
      { label: "Events calendar", href: "/knowledge-base/calendar" },
      { label: "Club races and challenges", href: "/explore/club-races" },
      { label: "Leagues", href: "/explore/leagues" },
      { label: "Ballot place criteria", href: "/knowledge-base/ballot-place-criteria" },
    ],
  },
  { label: "Petts Wood 10K", href: "/petts-wood-10k" },
  {
    label: "Members",
    links: [
      { label: "Member information", href: "/explore/member-information" },
      { label: "Club kit and perks", href: "/explore/kit-and-perks" },
      { label: "Safety and leaders’ guidance", href: "/explore/safety-and-guidance" },
      { label: "Records and awards", href: "/explore/records-and-awards" },
    ],
  },
  {
    label: "About",
    links: [
      { label: "About the club", href: "/about" },
      { label: "Committee and contacts", href: "/knowledge-base/committee" },
      { label: "Member stories", href: "/knowledge-base/member-spotlight" },
      { label: "Charity", href: "/knowledge-base/2026-charity" },
      { label: "Club documents", href: "/explore/club-documents" },
    ],
  },
];
