export const sections = {
  "member-information": {
    title: "Member information",
    intro: "Useful information for running, training and taking part in club life. These pages are public.",
    links: [
      { title: "Joining and membership", href: "/join", description: "Plan your first run and find membership details." },
      { title: "Weekly runs", href: "/weekly-runs", description: "Explore club nights, training and social runs." },
      { title: "Where we meet", href: "/knowledge-base/location", description: "Find our meeting point and location information." },
      { title: "Member events", href: "/events", description: "Discover activities and events for club members." },
      { title: "Knowledge base", href: "/knowledge-base", description: "Browse club guidance, information and resources." },
    ],
  },
  "kit-and-perks": {
    title: "Club kit and perks",
    intro: "Find information about club kit and member benefits.",
    links: [
      { title: "Club kit", href: "/knowledge-base/club-kit" },
      { title: "Members’ perks", href: "/knowledge-base/membersservices" },
    ],
  },
  "safety-and-guidance": {
    title: "Safety and leaders’ guidance",
    intro: "Information to help members and run leaders prepare for club runs.",
    links: [
      { title: "Safety", href: "/knowledge-base/safety" },
      { title: "Leaders’ guidance", href: "/knowledge-base/leaders-guidance" },
    ],
  },
  "records-and-awards": {
    title: "Records and awards",
    intro: "Celebrate club achievements and explore the records.",
    links: [
      { title: "Club records", href: "/knowledge-base/club-records" },
      { title: "Club awards", href: "/knowledge-base/club-awards" },
    ],
  },
  "club-documents": {
    title: "Club documents",
    intro: "Read the club’s constitution, data protection information and reports.",
    links: [
      { title: "Constitution", href: "/knowledge-base/constitution" },
      { title: "Data protection", href: "/knowledge-base/data-protection" },
      { title: "Reports to members", href: "/knowledge-base/reports-to-members" },
    ],
  },
} as const;
