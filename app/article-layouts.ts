// Chosen in Sanity, so an article keeps its layout when its address changes.
export const articleLayouts = [
  { value: "standard", title: "Standard article" },
  { value: "competition", title: "Competition (fixtures, standings and previous years)" },
  { value: "records", title: "Records tables" },
  { value: "reports", title: "Meetings and reports by year" },
  { value: "awards", title: "Club awards" },
  { value: "people", title: "People with photos" },
  { value: "location", title: "Location with a map" },
] as const;

export type ArticleLayout = (typeof articleLayouts)[number]["value"];
