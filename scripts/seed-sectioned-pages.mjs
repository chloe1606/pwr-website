import assert from "node:assert/strict";
import { chmod, readFile, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const requireStudio = createRequire(new URL("../../studio-pwr-website/package.json", import.meta.url));
const client = requireStudio("@sanity/cli").getCliClient({ apiVersion: "2025-02-19" }).withConfig({ perspective: "raw", useCdn: false });
if (client.config().projectId !== "5ep6tsbr" || client.config().dataset !== "production") throw new Error("Unexpected content target.");
const [mode, snapshotPath] = process.argv.slice(2);
if (!["snapshot", "check", "apply", "verify"].includes(mode) || !snapshotPath) throw new Error("Expected snapshot|check|apply|verify and a snapshot path.");
const ids = ["aboutPage", "beginnersPage"];
const existing = await client.fetch('*[_id in $ids]', { ids: [...ids, ...ids.map((id) => `drafts.${id}`)] });
const contacts = await client.fetch('*[_id == "clubContacts"][0]{membershipEmail}');
assert.ok(contacts?.membershipEmail, "Missing membership contact.");

function load(relative) {
  const file = new URL(relative, import.meta.url);
  const exports = {};
  runInNewContext(ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText, {
    exports,
    require: (name) => name === "next/link" ? { default: ({ children, href, className }) => React.createElement("a", { href, className }, children) }
      : name === "@/app/components/ClubContacts" || name === "./ClubContacts" ? {
        MembershipContact: () => React.createElement("a", { href: `mailto:${contacts.membershipEmail}` }, contacts.membershipEmail),
      }
      : name === "@/sanity/lib/live" ? { sanityFetch: () => { throw new Error("Unexpected fetch during source comparison."); } }
      : name === "@/sanity/lib/queries" ? {}
      : require(name),
  }, { filename: fileURLToPath(file) });
  return exports;
}
const children = (node) => React.Children.toArray(node.props.children);
function text(node) {
  if (Array.isArray(node)) return node.map(text).join("");
  assert.ok(typeof node === "string" || typeof node === "number", "Unexpected inline formatting in source.");
  return String(node);
}
function paragraphs(nodes) {
  return nodes.map((node, index) => {
    assert.equal(node.type, "p", "Unexpected non-paragraph content.");
    return { _type: "block", _key: `paragraph-${index}`, style: "normal", markDefs: [],
      children: [{ _type: "span", _key: "text", marks: [], text: text(node.props.children) }] };
  });
}
function link(node) {
  return { label: text(children(node).filter((item) => !React.isValidElement(item))).trim(), href: node.props.href };
}
function hero(node) {
  const [label, heading, introduction] = children(children(node)[0]);
  const lines = children(heading);
  assert.equal(lines[1].type, "br");
  assert.equal(lines[2].type, "em");
  return { eyebrow: text(label.props.children), headingFirst: text(lines[0]),
    headingHighlight: text(lines[2].props.children), introduction: text(introduction.props.children) };
}

if (mode === "snapshot") {
  assert.equal(existing.length, 0, "Sectioned-page documents already exist; refusing to replace them.");
  const sources = ["about", "beginners"].map((route) => {
    const pageExports = load(`../app/${route}/page.tsx`);
    const tree = pageExports.default();
    const [opening, grid] = children(tree);
    const [main, aside] = children(grid);
    const mainItems = children(main), asideItems = children(aside);
    const document = { _id: `${route}Page`, _type: `${route}Page`, pageTitle: pageExports.metadata.title, hero: hero(opening) };
    if (route === "beginners") {
      const before = mainItems.findIndex((item) => item.type === "h3");
      assert.equal(before, 5);
      document.course = { eyebrow: text(mainItems[0].props.children), heading: text(mainItems[1].props.children), body: paragraphs(mainItems.slice(2, before)) };
      document.preparation = { heading: text(mainItems[before].props.children), body: paragraphs(mainItems.slice(before + 1, -1)), button: link(mainItems.at(-1)) };
      document.information = { eyebrow: text(asideItems[0].props.children), heading: text(asideItems[1].props.children),
        body: paragraphs(asideItems.slice(2, -1)), link: link(children(asideItems.at(-1))[0]) };
    } else {
      document.story = { eyebrow: text(mainItems[0].props.children), heading: text(mainItems[1].props.children),
        body: paragraphs(mainItems.slice(2, -1)), button: link(mainItems.at(-1)) };
      const contact = children(asideItems[2]);
      assert.equal(contact[1].type, React.Suspense);
      document.contact = { eyebrow: text(asideItems[0].props.children), heading: text(asideItems[1].props.children),
        beforeEmail: text(contact[0]), afterEmail: text(contact[2]), link: link(children(asideItems[3])[0]) };
    }
    return { document, html: renderToStaticMarkup(tree) };
  });
  await writeFile(snapshotPath, JSON.stringify(sources, null, 2), { mode: 0o600 });
  await chmod(snapshotPath, 0o600);
  console.log("Snapshotted About and Beginners copy, links and rendered layouts.");
} else {
  const sources = JSON.parse(await readFile(snapshotPath, "utf8"));
  const { SectionedPageContent } = load("../app/components/SanitySectionedPage.tsx");
  for (const source of sources) {
    assert.equal(renderToStaticMarkup(SectionedPageContent({ page: source.document })), source.html,
      `Rendered content or layout changed: ${source.document._id}`);
  }
  if (mode === "check") {
    console.log("Both new renderers match the original HTML exactly.");
  } else if (mode === "apply") {
    assert.equal(existing.length, 0, "Documents now exist; refusing to overwrite them.");
    let transaction = client.transaction();
    for (const source of sources) transaction = transaction.createIfNotExists(source.document);
    await transaction.commit();
    console.log("Published two initial singleton documents; original rendered content and layouts match exactly.");
  } else {
    assert.equal(existing.length, 2, "Unexpected page or draft inventory.");
    for (const source of sources) {
      const saved = existing.find((item) => item._id === source.document._id);
      for (const [field, value] of Object.entries(source.document)) assert.deepEqual(saved[field], value, `Content differs: ${source.document._id}.${field}`);
    }
    console.log("Verified both published pages against the original copy, links and rendered layouts.");
  }
}
