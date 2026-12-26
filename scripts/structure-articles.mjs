import assert from "node:assert/strict";
import { chmod, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { structureCompetition, structureReports } from "../app/knowledge-base/[slug]/structure-article-content.mjs";
import { blockText, groupGrandPrix } from "../app/knowledge-base/[slug]/grand-prix.mjs";

const requireStudio = createRequire(new URL("../../studio-pwr-website/package.json", import.meta.url));
const { getCliClient } = requireStudio("@sanity/cli");
const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({ perspective: "raw", useCdn: false });
if (client.config().projectId !== "5ep6tsbr" || client.config().dataset !== "production") throw new Error("Unexpected migration target.");

const [mode, snapshot] = process.argv.slice(2);
if (!["snapshot", "apply", "verify"].includes(mode) || !snapshot) throw new Error("Usage: sanity exec scripts/structure-articles.mjs --with-user-token -- snapshot|apply|verify <snapshot.json>");
const query = '*[_type == "article" && (slug.current match "grand-prix*" || slug.current in ["pwr-yacht-races", "reports-to-members"])] | order(_id asc)';
const documents = await client.fetch(query);

function effectiveLinks(value, result = []) {
  if (Array.isArray(value)) for (const item of value) effectiveLinks(item, result);
  else if (value && typeof value === "object") {
    if (value._type === "block") {
      for (const child of value.children || []) {
        for (const mark of child.marks || []) {
          const href = value.markDefs?.find((definition) => definition._key === mark)?.href;
          if (href && child.text?.trim()) result.push(JSON.stringify([href, child.text.trim()]));
        }
      }
    }
    for (const item of Object.values(value)) if (typeof item === "object") effectiveLinks(item, result);
  }
  return result.sort();
}

const text = (blocks) => (blocks || []).map(blockText).join(" ");
const words = (value) => value.replace(/[\u200B-\u200D\uFEFF#|]/g, " ").replace(/\s+/g, " ").trim();

function fieldsFor(document) {
  if (!Array.isArray(document.body)) throw new Error(`Missing legacy body: ${document._id}`);
  const field = document.slug.current === "reports-to-members" ? "reportSections" : "competitionSections";
  if (document[field]?.length) return {};
  const sections = field === "reportSections" ? structureReports(document.body) : structureCompetition(document.body);
  if (!sections.length) throw new Error(`No sections extracted: ${document._id}`);
  for (const section of sections) {
    if (section.kind === "fixtures" && !section.fixtures.length) throw new Error(`No fixtures extracted: ${document._id}`);
    if (section.kind === "archive" && !section.years.length) throw new Error(`No archive years extracted: ${document._id}`);
  }
  assert.deepEqual(effectiveLinks(sections), effectiveLinks(document.body), `Link text or destinations changed: ${document._id}`);
  const sourceText = field === "reportSections" ? text(document.body) : groupGrandPrix(document.body).map((section) =>
    `${section.title} ${text(section.blocks.filter((block) => !/^\s*\|\s*Date\s*\|\s*(?:Race|Location)\s*\|\s*$/i.test(blockText(block))))}`,
  ).join(" ");
  const targetText = sections.map((section) => [
    section.heading, text(section.body),
    ...(section.fixtures || []).map((fixture) => `${fixture.round} ${fixture.date} ${fixture.race} ${text(fixture.report)}`),
    ...(section.years || []).map((year) => `${year.year} ${text(year.body)}`), text(section.trailingBody),
  ].join(" ")).join(" ");
  assert.equal(words(targetText), words(sourceText), `Visible copy changed during conversion: ${document._id}`);
  return { [field]: sections };
}

if (mode === "snapshot") {
  await writeFile(snapshot, JSON.stringify(documents, null, 2), { mode: 0o600 });
  await chmod(snapshot, 0o600);
  console.log(JSON.stringify(documents.map((document) => {
    const fields = fieldsFor(document);
    const sections = fields.competitionSections || fields.reportSections || [];
    return { id: document._id, slug: document.slug.current, sections: sections.length,
      fixtures: sections.flatMap((section) => section.fixtures || []).length,
      years: sections.flatMap((section) => section.years || []).map((year) => year.year) };
  })));
} else {
  const original = JSON.parse(await readFile(snapshot, "utf8"));
  assert.deepEqual(documents.map((document) => document._id), original.map((document) => document._id), "The article inventory changed.");
  if (mode === "apply") {
    let transaction = client.transaction();
    let updates = 0;
    for (const document of original) {
      const current = documents.find((item) => item._id === document._id);
      const fields = fieldsFor(document);
      if (!Object.keys(fields).length) continue;
      if (Object.keys(fields).every((field) => current[field]?.length)) {
        console.log(`Already converted; preserving current edits: ${document._id}`);
        continue;
      }
      assert.equal(current._rev, document._rev, `Content changed since snapshot: ${document._id}`);
      transaction = transaction.patch(document._id, (patch) => patch.ifRevisionId(document._rev).set(fields));
      updates++;
    }
    if (updates) await transaction.commit();
    console.log(`Updated ${updates} documents; published documents and drafts were patched independently.`);
  } else {
    for (const document of original) {
      const current = documents.find((item) => item._id === document._id);
      for (const [field, value] of Object.entries(document)) {
        if (!["_rev", "_updatedAt"].includes(field)) assert.deepEqual(current[field], value, `Existing field changed: ${document._id}.${field}`);
      }
      for (const [field, value] of Object.entries(fieldsFor(document))) assert.deepEqual(current[field], value, `Structured content differs: ${document._id}.${field}`);
    }
    console.log(`Verified ${original.length} documents: all existing fields, drafts and generated sections preserved.`);
  }
}
