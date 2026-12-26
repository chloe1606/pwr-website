import { PortableText } from "next-sanity";
import type { ArticleQueryResult } from "@/sanity.types";
import { blockText, groupGrandPrix, parseGrandPrixFixture, splitGrandPrixYears } from "./grand-prix.mjs";

type ArticleBlock = NonNullable<ArticleQueryResult>["body"][number];

function Fixtures({ blocks }: { blocks: ArticleBlock[] }) {
  return blocks.map((block) => {
    if (/^\s*\|\s*Date\s*\|\s*Race\s*\|\s*$/i.test(blockText(block))) return null;
    const fixture = parseGrandPrixFixture(block);
    if (!fixture) return <PortableText key={block._key} value={[block]} />;
    return (
      <div className="grand-prix-fixture" key={block._key}>
        <div>
          <span className="grand-prix-round">Round {fixture.round}</span>
          <span className="grand-prix-date">{fixture.date}</span>
        </div>
        <div>
          <h3>{fixture.race}</h3>
          {blockText(fixture.report).trim() && <PortableText value={[fixture.report]} />}
        </div>
      </div>
    );
  });
}

export function GrandPrixArticle({ body }: { body: ArticleBlock[] }) {
  const sections = groupGrandPrix(body);
  return (
    <div className="grand-prix-sections">
      <nav className="grand-prix-nav" aria-label="On this page">
        {sections.map((section, index) => section.title ? (
          <a href={`#grand-prix-${index}`} key={section.blocks[0]._key}>
            {section.title === section.title.toUpperCase()
              ? section.title.charAt(0) + section.title.slice(1).toLowerCase()
              : section.title.charAt(0).toUpperCase() + section.title.slice(1)}
          </a>
        ) : null)}
      </nav>
      {sections.map((section, index) => {
        const title = section.title === section.title.toUpperCase()
          ? section.title.charAt(0) + section.title.slice(1).toLowerCase()
          : section.title.charAt(0).toUpperCase() + section.title.slice(1);
        if (/^previous years$/i.test(section.title)) {
          const sourceBlocks = section.blocks.filter((block) => /^View the original club page$/i.test(blockText(block).trim()));
          const archiveBlocks = section.blocks.filter((block) => !sourceBlocks.includes(block));
          return (
            <section className="grand-prix-archive" id={`grand-prix-${index}`} key={section.blocks[0]._key}>
              <h2>{title}</h2>
              <p>Open a year to see its winners and race reports.</p>
              {splitGrandPrixYears(archiveBlocks).map((group, groupIndex) => group.year === null ? (
                <PortableText value={group.blocks} key={groupIndex} />
              ) : (
                <details className="reports-year grand-prix-year" key={groupIndex}>
                  <summary>{group.year} Grand Prix <span aria-hidden="true">▶</span></summary>
                  <div className="reports-year-content"><PortableText value={group.blocks} /></div>
                </details>
              ))}
              <PortableText value={sourceBlocks} />
            </section>
          );
        }
        return (
          <section className="grand-prix-card" id={`grand-prix-${index}`} key={section.blocks[0]._key}>
            {title && <h2>{title}</h2>}
            {/fixtures/i.test(section.title)
              ? <Fixtures blocks={section.blocks} />
              : <PortableText value={section.blocks} />}
          </section>
        );
      })}
    </div>
  );
}
