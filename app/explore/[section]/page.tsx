import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cardColor } from "@/app/card-colors";

const sections = {
  "club-races": {
    title: "Club races and challenges",
    intro: "Find out about the races and challenges that bring club members together.",
    links: [
      { title: "Grand Prix", href: "/knowledge-base/grand-prix-2026" },
      { title: "PWR Yacht Races", href: "/knowledge-base/pwr-yacht-races" },
      { title: "Fun runs", href: "/knowledge-base/fun-runs" },
    ],
  },
  leagues: {
    title: "Leagues",
    intro: "Explore the leagues in which Petts Wood Runners take part.",
    links: [
      { title: "Assembly League", href: "/knowledge-base/assembly-league" },
      { title: "Kent Fitness League", href: "/knowledge-base/kent-fitness-league" },
    ],
  },
  "member-information": {
    title: "Member information",
    intro: "Useful information for running, training and taking part in club life. These pages are public.",
    links: [
      { title: "Welcome to PWR", href: "/knowledge-base/welcome-to-pwr" },
      { title: "Joining and membership", href: "/join" },
      { title: "Weekly runs", href: "/weekly-runs" },
      { title: "Where we meet", href: "/knowledge-base/location" },
      { title: "Member events", href: "/events" },
      { title: "Knowledge base", href: "/knowledge-base" },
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

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const page = Object.entries(sections).find(([key]) => key === section)?.[1];
  if (!page) notFound();

  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="eyebrow">PETTS WOOD RUNNERS</p>
          <h1>{page.title}</h1>
          <p>{page.intro}</p>
        </div>
      </section>
      <section className="section wrap">
        <div className="card-grid">
          {page.links.map((link, index) => (
            <article className="feature-card" style={{ backgroundColor: cardColor(index) }} key={link.href}>
              <h3>{link.title}</h3>
              <Link className="card-link" href={link.href}>Read more <span aria-hidden="true">▶</span></Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

export default function ExploreSection({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={<p className="section wrap">Loading page…</p>}><Section params={params} /></Suspense>;
}
