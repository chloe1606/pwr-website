import { isValidElement, type ReactNode } from "react";
import About from "@/app/about/page";
import Beginners from "@/app/beginners/page";
import Join from "@/app/join/page";
import WeeklyRuns from "@/app/weekly-runs/page";
import { sections } from "@/app/explore/sections";

function textContent(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textContent).join(" ");
  if (isValidElement<{ children?: ReactNode }>(node)) return textContent(node.props.children);
  return "";
}

export const staticPages = [
  { title: "About the club", href: "/about", text: textContent(About()) },
  { title: "New to running", href: "/beginners", text: textContent(Beginners()) },
  { title: "Join the club", href: "/join", text: textContent(Join()) },
  { title: "Weekly runs", href: "/weekly-runs", text: textContent(WeeklyRuns()) },
  { title: "Knowledge base", href: "/knowledge-base", text: "Explore articles and advice from Petts Wood Runners." },
  ...Object.entries(sections).map(([slug, section]) => ({
    title: section.title,
    href: `/explore/${slug}`,
    text: [section.intro, ...section.links.map((link) => `${link.title} ${"description" in link ? link.description : ""}`)].join(" "),
  })),
];
