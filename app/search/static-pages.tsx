import { sections } from "@/app/explore/sections";

export const staticPages = [
  { title: "Knowledge base", href: "/knowledge-base", text: "Explore articles and advice from Petts Wood Runners." },
  ...Object.entries(sections).map(([slug, section]) => ({
    title: section.title,
    href: `/explore/${slug}`,
    text: [section.intro, ...section.links.map((link) => `${link.title} ${"description" in link ? link.description : ""}`)].join(" "),
  })),
];
