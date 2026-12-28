import {PortableText, type PortableTextComponents} from "next-sanity";
import {EditorContent} from "@/app/components/EditorContent";
import type {ArticleQueryResult} from "@/sanity.types";
import {displaySectionTitle} from "./grand-prix.mjs";
import {awardTimetable, groupClubAwards, groupClubRecords, splitAwardCategories} from "./group-recognition.mjs";

type Body = NonNullable<ArticleQueryResult>["body"];
type RecordTable = Extract<ReturnType<typeof groupClubRecords>[number]["parts"][number], {kind: "table"}>;
const inlineComponents: PortableTextComponents = {block: {normal: ({children}) => <>{children}</>}};

function RecordsTable({table, title}: {table: RecordTable; title: string}) {
  return (
    <div className="recognition-table-wrap" tabIndex={0} role="region" aria-label={`${title}: scrollable table`}>
      <table className="recognition-table" data-columns={table.headers.length}>
        <caption>{title}</caption>
        <thead><tr>{table.headers.map((header, index) => <th scope="col" key={index}>{header}</th>)}</tr></thead>
        <tbody>{table.rows.map((row) => (
          <tr key={row.key}>{row.cells.map((cell, index) => (
            <td key={index}><PortableText value={[cell]} /></td>
          ))}</tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export function ClubRecordsArticle({body}: {body: Body}) {
  const groups = groupClubRecords(body);
  const firstTable = groups.findIndex((group) => group.parts.some((part) => part.kind === "table"));
  return (
    <div className="recognition-sections">
      <p>Open a distance or representative category to see its records. Tables can be scrolled sideways on smaller screens.</p>
      {groups.map((group, index) => {
        const title = displaySectionTitle(group.title);
        const content = group.parts.map((part) => part.kind === "table"
          ? <RecordsTable key={part.key} table={part} title={title} />
          : <EditorContent key={part.blocks[0]._key} body={part.blocks} />);
        return group.parts.some((part) => part.kind === "table") ? (
          <details className="recognition-disclosure" key={index} open={index === firstTable}>
            <summary><span>{title}</span><span aria-hidden="true">&#9654;</span></summary>
            <div className="recognition-disclosure-content">{content}</div>
          </details>
        ) : (
          <section className="recognition-card" key={index}>
            {title && <h2>{title}</h2>}{content}
          </section>
        );
      })}
    </div>
  );
}

type RecordSections = NonNullable<NonNullable<ArticleQueryResult>["recordSections"]>;

function StructuredTable({section}: {section: RecordSections[number]}) {
  const selections = section.kind === "selections";
  const headers = selections ? ["Name", "Event", "Competition", "Date"]
    : ["Age Category", "Name", section.measure === "distance" ? "Distance" : "Time", "Venue / Event", "Date"];
  return (
    <div className="recognition-table-wrap" tabIndex={0} role="region" aria-label={`${section.heading}: scrollable table`}>
      <table className="recognition-table" data-columns={headers.length}>
        <caption>{section.heading}</caption>
        <thead><tr>{headers.map((header) => <th scope="col" key={header}>{header}</th>)}</tr></thead>
        <tbody>
          {selections ? section.selections?.map((row) => (
            <tr key={row._key}><td>{row.name}</td><td>{row.event}</td><td>{row.competition}</td><td>{row.date}</td></tr>
          )) : section.results?.map((row) => row.name?.trim() ? (
            <tr key={row._key}>
              <td>{row.category}</td><td>{row.name}</td>
              <td>{row.result}{row.fastest && <> <strong>#</strong></>}</td>
              <td>{row.resultsUrl ? <a href={row.resultsUrl}>{row.event}</a> : row.event}</td>
              <td>{row.date}</td>
            </tr>
          ) : <tr key={row._key}><td>{row.category}</td><td><em>Currently unclaimed</em></td><td /><td /><td /></tr>)}
        </tbody>
      </table>
    </div>
  );
}

export function StructuredRecords({sections}: {sections: RecordSections}) {
  const firstTable = sections.findIndex((section) => section.kind !== "content");
  return (
    <div className="recognition-sections">
      <p>Open a distance or representative category to see its records. Tables can be scrolled sideways on smaller screens.</p>
      {sections.map((section, index) => section.kind === "content" ? (
        <section className="recognition-card" key={section._key}><h2>{section.heading}</h2><EditorContent body={section.body ?? []} /></section>
      ) : (
        <details className="recognition-disclosure" key={section._key} open={index === firstTable}>
          <summary><span>{section.heading}</span><span aria-hidden="true">&#9654;</span></summary>
          <div className="recognition-disclosure-content"><StructuredTable section={section} /><EditorContent body={section.body ?? []} /></div>
        </details>
      ))}
    </div>
  );
}

export function ClubAwardsArticle({body}: {body: Body}) {
  const groups = groupClubAwards(body);
  const schedule = awardTimetable(body);
  return (
    <div className="recognition-sections">
      {groups.map((group, index) => {
        if (/^Categories$/i.test(group.title)) {
          const {before, cards, after} = splitAwardCategories(group.blocks);
          return (
            <section key={index}>
              <h2>{group.title}</h2>
              <EditorContent body={before} />
              {cards.length > 0 && <div className="card-grid award-cards">{cards.map((card) => (
                <article className="recognition-card" key={card.block._key}>
                  <p className="eyebrow">Annual award {card.number}</p>
                  <h3><PortableText value={[card.block]} components={inlineComponents} /></h3>
                </article>
              ))}</div>}
              <div className="award-category-notes"><EditorContent body={after} /></div>
            </section>
          );
        }
        const isCriteria = /^(Runner\(s\)|Most Improved|Overall Contribution)/.test(group.title);
        const isProcess = /^Process$/i.test(group.title) && index > 0;
        return isCriteria || isProcess ? (
          <details className="recognition-disclosure" key={index}>
            <summary><span>{isProcess ? "Nominations and voting" : group.title}</span><span aria-hidden="true">&#9654;</span></summary>
            <div className="recognition-disclosure-content"><EditorContent body={group.blocks} /></div>
          </details>
        ) : (
          <section className="recognition-card" key={index}>
            {group.title && <h2>{group.title}</h2>}<EditorContent body={group.blocks} />
          </section>
        );
      })}
      {schedule.length > 0 && (
        <section>
          <h2>Awards timetable</h2>
          <div className="recognition-table-wrap" tabIndex={0} role="region" aria-label="Awards timetable: scrollable table">
            <table className="recognition-table award-timetable">
              <caption>Annual nominations and awards</caption>
              <thead><tr><th scope="col">When</th><th scope="col">What happens</th></tr></thead>
              <tbody>{schedule.map((stage) => <tr key={stage.stage}><td>{stage.when}</td><td>{stage.stage}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
