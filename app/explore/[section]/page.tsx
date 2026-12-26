import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { cardColor } from "@/app/card-colors";
import { sections } from "../sections";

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
              {"description" in link && <p>{link.description}</p>}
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
