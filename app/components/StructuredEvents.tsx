import Link from "next/link";
import type { PageArticleQueryResult } from "@/sanity.types";
import { resolveContentLink } from "@/app/content-links";
import { ContentImage, EditorCards } from "./EditorContent";

export function StructuredEvents({ article }: { article: NonNullable<PageArticleQueryResult> }) {
  const calendar = article.eventCalendar;
  const calendarHref = calendar ? resolveContentLink(calendar.link) : null;
  return (
    <section className="section wrap sanity-link-cards">
      {calendar && calendarHref && (
        <aside className="event-calendar" aria-labelledby="event-calendar-heading">
          <div>
            {calendar.image && <ContentImage image={calendar.image} />}
            <h2 id="event-calendar-heading">{calendar.title}</h2><p>{calendar.description}</p>
          </div>
          <Link className="button button-dark" href={calendarHref}>{calendar.linkText} <span aria-hidden="true">▶</span></Link>
        </aside>
      )}
      {article.eventSections?.map((section) => (
        <section className="event-editor-section" key={section._key}>
          <h3>{section.heading}</h3>
          {section.introduction && <p className="event-section-introduction">{section.introduction}</p>}
          <EditorCards cards={section.cards} tone={section.category} />
        </section>
      ))}
    </section>
  );
}
