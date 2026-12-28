import { EditorContent } from "@/app/components/EditorContent";
import { PortableText } from "next-sanity";
import type { ArticleQueryResult } from "@/sanity.types";
import { displaySectionTitle } from "./grand-prix.mjs";

type Article = NonNullable<ArticleQueryResult>;
type CompetitionSections = NonNullable<Article["competitionSections"]>;
type ReportSections = NonNullable<Article["reportSections"]>;

export function StructuredCompetition({ sections, name }: { sections: CompetitionSections; name: string }) {
  return (
    <div className="grand-prix-sections">
      <nav className="grand-prix-nav" aria-label="On this page">
        {sections.map((section, index) => section.heading ? (
          <a key={section._key} href={`#grand-prix-${index}`}>{displaySectionTitle(section.heading)}</a>
        ) : null)}
      </nav>
      {sections.map((section, index) => (
        <section className={section.kind === "archive" ? "grand-prix-archive" : "grand-prix-card"}
          key={section._key} id={`grand-prix-${index}`}>
          {section.heading && <h2>{displaySectionTitle(section.heading)}</h2>}
          <EditorContent body={section.body ?? []} />
          {section.kind === "fixtures" && section.fixtures?.map((fixture) => (
            <div className="grand-prix-fixture" key={fixture._key}>
              <div>
                <span className="grand-prix-round">Round {fixture.round}</span>
                <span className="grand-prix-date">{fixture.date}</span>
              </div>
              <div>
                <h3>{fixture.race}</h3>
                {fixture.report?.length ? <PortableText value={fixture.report} /> : null}
              </div>
            </div>
          ))}
          {section.kind === "archive" && (
            <>
              <p>Open a year to see its winners and race reports.</p>
              {section.years?.map((year) => (
                <details className="reports-year grand-prix-year" key={year._key}>
                  <summary>{year.year} {name} <span aria-hidden="true">▶</span></summary>
                  <div className="reports-year-content"><EditorContent body={year.body ?? []} /></div>
                </details>
              ))}
              <EditorContent body={section.trailingBody ?? []} />
            </>
          )}
        </section>
      ))}
    </div>
  );
}

export function StructuredReports({ sections }: { sections: ReportSections }) {
  const latestYear = Math.max(0, ...sections.map((section) => section.year ?? 0));
  const groups: { year: number | null; sections: ReportSections }[] = [];
  for (const section of sections) {
    const last = groups.at(-1);
    if (section.year && last?.year === section.year) last.sections.push(section);
    else groups.push({ year: section.year ?? null, sections: [section] });
  }
  return groups.map((group) => {
    const content = group.sections.map((section) => (
      <section key={section._key}>
        {section.heading && <h2>{section.heading}</h2>}
        <EditorContent body={section.body ?? []} />
      </section>
    ));
    return !group.year || group.year === latestYear ? <div key={group.sections[0]._key}>{content}</div> : (
      <details className="reports-year" key={group.sections[0]._key}>
        <summary>{group.year} meetings and reports <span aria-hidden="true">▶</span></summary>
        <div className="reports-year-content">{content}</div>
      </details>
    );
  });
}
