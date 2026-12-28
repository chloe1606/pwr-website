import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { parse, evaluate } from "groq-js";
import { groupEventBody } from "./components/group-event-body.mjs";
import { structureCompetition, structureReports } from "./knowledge-base/[slug]/structure-article-content.mjs";
import { awardTimetable, groupClubAwards, groupClubRecords, splitAwardCategories } from "./knowledge-base/[slug]/group-recognition.mjs";

const require = createRequire(import.meta.url);
const cache = new Map();
let sectionedPageData = null;
const site = { clubName: "Test Runners", nameFirstLine: "Test", nameSecondLine: "Runners", description: "A friendly club." };
function load(path) {
  if (cache.has(path)) return cache.get(path);
  const exports = {};
  const compiled = ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  runInNewContext(compiled, {
    exports, URL, URLSearchParams,
    require: (name) => name === "next/image"
      ? { default: (props) => createElement("img", { src: props.src, alt: props.alt, width: props.width, height: props.height }) }
      : name === "sanity" ? { setIfMissing: (value) => ({ setIfMissing: value }), insert: (items, position, path) => ({ insert: items, position, path }), unset: (path) => ({ unset: path }), defineType: (value) => value, defineField: (value) => value, defineArrayMember: (value) => value }
      : name === "./editorContent" && path.includes("studio-pwr-website") ? load("../../studio-pwr-website/schemaTypes/editorContent.ts")
      : name === "next-sanity" && path.endsWith("queries.ts") ? { defineQuery: (value) => value }
      : name === "@/sanity/lib/image"
      ? { urlFor: () => ({ width() { return this; }, height() { return this; }, fit() { return this; }, auto() { return this; }, url: () => "https://cdn.sanity.io/images/5ep6tsbr/production/test-1400x900.jpg" }) }
      : name === "@/app/content-links" || name === "./content-links" ? load("./content-links.ts")
      : name === "@/app/card-colors" ? load("./card-colors.ts")
      : name === "./EditorContent" || name === "@/app/components/EditorContent" ? load("./components/EditorContent.tsx")
      : name === "./CardLink" || name === "@/app/components/CardLink" ? load("./components/CardLink.tsx")
      : name === "./grand-prix.mjs" ? require("./knowledge-base/[slug]/grand-prix.mjs")
      : name === "./group-recognition.mjs" ? require("./knowledge-base/[slug]/group-recognition.mjs")
      : name === "@/sanity/lib/live" ? { sanityFetch: async () => ({ data: sectionedPageData }) }
      : name === "@/sanity/lib/queries" ? load("../sanity/lib/queries.ts")
      : name === "./ClubContacts" ? { FooterContacts: () => null, MembershipContact: () => createElement("a", { href: "mailto:joining@example.com" }, "joining@example.com") }
      : name === "./seo" && path.includes("studio-pwr-website") ? load("../../studio-pwr-website/schemaTypes/seo.ts")
      : name.endsWith("explore/section-pages") ? load("./explore/section-pages.ts")
      : name.endsWith("app/embed-links") ? load("./embed-links.ts")
      : name === "@/app/page-metadata" ? load("./page-metadata.ts")
      : name === "./addresses" || name === "./siteDetails" ? load(`../../studio-pwr-website/schemaTypes/${name.slice(2)}.ts`)
      : name === "./previous-addresses-input" ? load("../../studio-pwr-website/schemaTypes/previous-addresses-input.ts")
      : name === "react" && path.includes("studio-pwr-website") ? { useEffect: () => {} }
      : name === "@/app/site-details" ? { getSiteDetails: async () => site }
      : name === "./PageLabel" ? { PageLabel: () => null }
      : name === "./CmsNavigation" ? { FooterNavigation: () => null }
      : name === "../pwr-website/app/content-links" ? load("./content-links.ts")
      : name === "rxjs" && path.includes("studio-pwr-website")
      ? createRequire(new URL("../../studio-pwr-website/package.json", import.meta.url))(name)
      : require(name),
  });
  cache.set(path, exports);
  return exports;
}
const { resolveContentLink } = load("./content-links.ts");
const { resolveNavigation } = load("./navigation.ts");
const { selectSitePage } = load("./pages/[slug]/select-site-page.ts");
const { EditorContent, ContentImage } = load("./components/EditorContent.tsx");
const { StructuredEvents } = load("./components/StructuredEvents.tsx");
const { StructuredCompetition, StructuredReports } = load("./knowledge-base/[slug]/StructuredArticles.tsx");
const { addressPatches } = load("../../studio-pwr-website/schemaTypes/previous-addresses-input.ts");
const { ClubRecordsArticle, ClubAwardsArticle, StructuredRecords } = load("./knowledge-base/[slug]/RecognitionArticle.tsx");
const { SectionedPageContent, sectionedPageMetadata } = load("./components/SanitySectionedPage.tsx");
const { buildNavigationFolders, navigationStructure, navigationStructureQuery } = load("../../studio-pwr-website/navigation-structure.ts");
const { videoEmbedUrl, calendarEmbedUrl } = load("./embed-links.ts");
const { composeMetadata } = load("./page-metadata.ts");
const { FooterContent } = load("./components/SiteFooter.tsx");
const existing = { kind: "existing", existing: "/join" };
const target = (type, id, slug) => ({ kind: "page", target: { _type: type, _id: id, slug } });

test("linked cards have no visible link text while keeping the destination and descriptive accessible name", () => {
  const html = renderToStaticMarkup(createElement(EditorContent, { body: [{
    _key: "cards", _type: "contentCards", cards: [{
      _key: "guide", title: "Training guide", description: "Choose a session.",
      linkText: "Read the guide", link: target("sitePage", "training", "training"),
    }],
  }] }));
  assert.match(html, /href="\/pages\/training"/);
  assert.match(html, /aria-label="Read the guide: Training guide"/);
  assert.match(html, /<a class="card-link"[^>]*><\/a>/);
  assert.doesNotMatch(html, />Read the guide</);
});
test("record tables preserve linked spans, duplicate headers, four-column honours and surrounding content", () => {
  const block = (_key, text, style = "normal") => ({ _key, _type: "block", style, markDefs: [], children: [{ _key: "text", _type: "span", text, marks: [] }] });
  const row = { ...block("row", ""), children: [
    { _key: "first", _type: "span", text: "M Senior | Alex | 04:50 ", marks: [] },
    { _key: "fastest", _type: "span", text: "#", marks: ["strong"] },
    { _key: "separator", _type: "span", text: " | ", marks: [] },
    { _key: "result", _type: "span", text: "Local Mile", marks: ["result"] },
    { _key: "last", _type: "span", text: " | 01-05-2026", marks: [] },
  ], markDefs: [{ _key: "result", _type: "link", href: "https://example.com/results" }] };
  const body = [block("title", "1 mile", "h2"), block("header", "Age Category | Name | Time | Venue / Event | Date"),
    row, block("duplicate", "Age Category | Name | Time | Venue / Event | Date"),
    block("second", "F Senior | Jo | 05:10 | Park | 02-05-2026"), block("unknown", "Incomplete | row"),
    { _key: "image", _type: "contentImage" }, block("honours", "County selection", "h2"),
    block("honours-header", "Name | Event | Competition | Date"), block("honour", "Sam | 20 mile | Inter Counties | 2026")];
  const original = structuredClone(body);
  const groups = groupClubRecords(body);
  assert.equal(groups[0].parts[0].rows.length, 2);
  assert.equal(groups[0].parts[0].rows[0].cells.length, 5);
  assert.ok(groups[0].parts[0].rows[0].cells[2].children.some((child) => child.text === "#" && child.marks.includes("strong")));
  assert.equal(groups[0].parts[0].rows[0].cells[3].markDefs[0].href, "https://example.com/results");
  assert.deepEqual(groups[0].parts[1].blocks, body.slice(5, 7));
  assert.equal(groups[1].parts[0].headers.length, 4);
  assert.equal(groups[1].parts[0].rows.length, 1);
  assert.equal(groupClubRecords(body.slice(0, 2))[0].parts[0].headers.length, 5);
  assert.deepEqual(body, original);
  const html = renderToStaticMarkup(createElement(ClubRecordsArticle, { body: body.filter((item) => item._type !== "contentImage") }));
  assert.equal((html.match(/<details[^>]* open=""/g) || []).length, 1);
  assert.match(html, /scope="col"/);
  assert.match(html, /href="https:\/\/example.com\/results"/);
  assert.match(html, /<strong>#<\/strong>/);
  assert.match(html, /Incomplete \| row/);
});

test("awards split inline criteria and category cards without losing notes or inventing timetable dates", () => {
  const block = (_key, text, style = "normal") => ({ _key, _type: "block", style, markDefs: [], children: [{ _key: "text", _type: "span", text, marks: [] }] });
  const body = [block("process", "Process", "h3"), block("intro", "Members vote on the awards."),
    block("categories", "Categories", "h3"),
    block("list", "The annual awards are:\n1. Female Runner of the Year\n2. Male Runner of the Year\n3. Most Improved Female Runner of the Year\n4. Most Improved Male Runner of the Year\n5. Overall Contribution to the Club of the Year\nNote: a special award is optional.\nCriteria and eligibility"),
    block("criteria", "First-claim members only.\nRunner(s) of the Year\nRecognise performance.\nMost Improved Runner(s) of the Year\nRecognise improvement.\nOverall Contribution to the Club\nRecognise volunteering.\nProcess\nIn April of each year, the Committee will approach the membership. The deadline for nominations will be the 15th April. Winners will be announced at the Club AGM in May.")];
  const original = structuredClone(body);
  const groups = groupClubAwards(body);
  assert.deepEqual(groups.map((group) => group.title), ["Process", "Categories", "Criteria and eligibility", "Runner(s) of the Year", "Most Improved Runner(s) of the Year", "Overall Contribution to the Club", "Process"]);
  const categories = splitAwardCategories(groups[1].blocks);
  assert.equal(categories.cards.length, 5);
  assert.match(categories.after.map((item) => item.children.map((child) => child.text).join("")).join(""), /special award is optional/);
  assert.deepEqual(awardTimetable(body).map((item) => item.when), ["April", "15th April", "May"]);
  assert.deepEqual(awardTimetable([block("changed", "In July of each year, the Committee will approach the membership. The deadline for nominations will be the 20th July. Winners will be announced at the Club AGM in August.")]).map((item) => item.when), ["July", "20th July", "August"]);
  assert.deepEqual(awardTimetable([block("unknown", "Dates will be announced later.")]), []);
  assert.deepEqual(body, original);
  const html = renderToStaticMarkup(createElement(ClubAwardsArticle, { body }));
  assert.match(html, /card-grid award-cards/);
  assert.equal((html.match(/<details/g) || []).length, 4);
  assert.match(html, /special award is optional/);
  assert.match(html, /<table[^>]*award-timetable/);
  assert.match(html, /15th April/);
});

test("Studio folders follow menu labels/order and resolve existing routes, index resources and event children", () => {
  const page = (_id, slug) => ({ _id, _type: "article", slug });
  const grandPrix = page("grand-prix", "grand-prix-2026");
  const calendar = page("calendar", "calendar");
  const events = {
    ...page("8ebc0ada-a3cf-4c27-9c00-fa7b28159902", "member-events"),
    eventCalendar: { title: "Coming up", link: target("article", calendar._id, calendar.slug) },
    eventSections: [{ _key: "club", heading: "Club races", cards: [
      { _key: "gp", title: "Grand Prix", link: target("article", grandPrix._id, grandPrix.slug) },
      { _key: "missing", title: "Unpublished", link: { kind: "page", target: null } },
      { _key: "self", title: "Events again", link: target("article", "8ebc0ada-a3cf-4c27-9c00-fa7b28159902", "member-events") },
    ] }],
  };
  const data = {
    navigation: { items: [
      { _key: "run", label: "Run with us", kind: "group", links: [
        { _key: "beginners", label: "New to running", link: { kind: "existing", existing: "/beginners" } },
      ] },
      { _key: "members", label: "Members", kind: "group", links: [
        { _key: "events", label: "Member events", link: { kind: "existing", existing: "/events" } },
        { _key: "records", label: "Records and awards", link: { kind: "existing", existing: "/explore/records-and-awards" } },
      ] },
      { _key: "trip", label: "Our next trip", kind: "link", link: target("sitePage", "trip", "summer-trip") },
      { _key: "hidden", label: "Unpublished", kind: "group", links: [{ label: "Draft", link: { kind: "page", target: null } }] },
    ] },
    documents: [events, grandPrix, calendar, page("records", "club-records"), page("unlisted", "other"),
      { _id: "sectionPage-records-and-awards", _type: "sectionPage", cards: [
        { _key: "records", title: "Our records", link: target("article", "records", "club-records") },
        { _key: "draft", title: "Unpublished", link: { kind: "page", target: null } },
        { _key: "library", title: "Library", link: { kind: "existing", existing: "/knowledge-base" } },
      ] },
      { _id: "trip", _type: "sitePage", slug: "summer-trip" }],
  };
  const folders = JSON.parse(JSON.stringify(buildNavigationFolders(data)));
  assert.deepEqual(folders.map(({ title }) => title), ["Run with us", "Members", "Our next trip"]);
  assert.deepEqual(folders[0].children[0].document, { _id: "beginnersPage", _type: "beginnersPage" });
  assert.deepEqual(folders[1].children[0].children.map(({ title }) => title), ["Overview", "Calendar", "Club races"]);
  assert.equal(folders[1].children[0].children[1].document._id, "calendar");
  const competitions = folders[1].children[0].children[2].children;
  assert.deepEqual(competitions.map(({ title }) => title), ["Grand Prix", "Events again"]);
  assert.equal(competitions[0].document._id, "grand-prix");
  assert.equal(competitions[1].document._id, events._id);
  const records = folders[1].children[1].children;
  assert.deepEqual(records.map(({ title }) => title), ["Overview", "Our records", "Library"]);
  assert.equal(records[0].document._id, "sectionPage-records-and-awards");
  assert.equal(records[2].children[0].document._id, "knowledgeBasePage");
  assert.equal(records[2].children[1].articleList, true);
  assert.equal(folders[2].children[0].document._id, "trip");
  assert.doesNotMatch(JSON.stringify(folders), /unlisted/);
  data.navigation.items.reverse();
  data.navigation.items[1].label = "Trips";
  assert.deepEqual(Array.from(buildNavigationFolders(data), ({ title }) => title), ["Trips", "Members", "Run with us"]);
  assert.throws(() => buildNavigationFolders({ ...data, navigation: null }), /Publish Website navigation/);
});

test("Studio uses one published live query, updates folders and keeps recovery settings explicit on failure", async () => {
  const { Subject, firstValueFrom, of, throwError } = createRequire(new URL("../../studio-pwr-website/package.json", import.meta.url))("rxjs");
  const builder = () => {
    const node = {};
    for (const method of ["id", "title", "items", "child", "schemaType", "documentId", "singleton"]) {
      node[method] = (value) => { node[`_${method}`] = value; return node; };
    }
    return node;
  };
  const S = Object.fromEntries(["list", "listItem", "document", "documentTypeList", "documentTypeListItem", "divider"]
    .map((method) => [method, builder]));
  const stream = new Subject();
  let calls = 0;
  const root = navigationStructure(S, { documentStore: { listenQuery: (query, params, options) => {
    calls++;
    assert.equal(query.fetch, navigationStructureQuery);
    assert.equal(options.perspective, "published");
    assert.ok(params.pageTypes.includes("sitePage"));
    return stream;
  } } });
  const titles = [];
  const subscription = root.subscribe((value) => titles.push(value._items.map((item) => item._title)));
  const items = [{ _key: "home", label: "Home", kind: "link", link: { kind: "existing", existing: "/" } }];
  stream.next({ navigation: { items }, documents: [] });
  stream.next({ navigation: null, documents: [] });
  stream.next({ navigation: { items: [{ ...items[0], label: "Welcome" }] }, documents: [] });
  subscription.unsubscribe();
  assert.equal(calls, 1);
  assert.deepEqual(Array.from(titles[0].filter(Boolean)), ["Home", "All pages", "Website settings"]);
  assert.deepEqual(Array.from(titles[1]), ["All pages", "Website settings"]);
  assert.equal(titles[2][0], "Welcome");
  const recovery = await firstValueFrom(navigationStructure(S, {
    documentStore: { listenQuery: () => of({ navigation: null, documents: [] }) },
  }));
  assert.match(recovery._title, /Menu folders unavailable/);
  assert.deepEqual(Array.from(recovery._items, (item) => item._title), ["All pages", "Website settings"]);
  const failedQuery = await firstValueFrom(navigationStructure(S, {
    documentStore: { listenQuery: () => throwError(() => new Error("Query failed")) },
  }));
  assert.match(failedQuery._title, /Menu folders unavailable/);
});

test("resolves published pages and canonical club routes, hides drafts and rejects invalid links", () => {
  assert.equal(resolveContentLink(target("sitePage", "page-1", "club-trip")), "/pages/club-trip");
  assert.equal(resolveContentLink(target("article", "article-1", "calendar")), "/knowledge-base/calendar");
  assert.equal(resolveContentLink(target("article", "8ebc0ada-a3cf-4c27-9c00-fa7b28159902", "member-events")), "/events");
  assert.equal(resolveContentLink(target("article", "e539ab0f-1a0f-461c-8f41-ba19d2408c5b", "10k")), "/petts-wood-10k");
  assert.equal(resolveContentLink(target("joiningPage", "joiningPage")), "/join");
  assert.equal(resolveContentLink(target("beginnersPage", "beginnersPage")), "/beginners");
  assert.equal(resolveContentLink(target("aboutPage", "aboutPage")), "/about");
  assert.equal(resolveContentLink({ kind: "external", url: "https://example.com/race" }), "https://example.com/race");
  for (const link of [{ kind: "page", target: null }, target("sitePage", "drafts.page", "draft"), target("sitePage", "versions.release.page", "release")]) {
    assert.equal(resolveContentLink(link), null);
  }
  assert.throws(() => resolveContentLink({ kind: "external", url: "javascript:alert(1)" }), /HTTPS/);
  assert.throws(() => resolveContentLink({ kind: "existing", existing: "//example.com" }), /Unknown/);
  assert.throws(() => resolveContentLink(target("sitePage", "bad")), /no supported/);
});

test("menus retain order and labels while hiding unavailable targets and empty groups in both menus and footer", () => {
  const hidden = { label: "Unpublished", link: { kind: "page", target: null } };
  const data = {
    items: [
      { kind: "link", label: "Join", link: existing },
      { kind: "group", label: "Members", links: [hidden, { label: "Trip", link: target("sitePage", "trip", "trip") }] },
      { kind: "group", label: "Empty", links: [hidden] },
      { kind: "link", ...hidden },
    ],
    footerLinks: [hidden, { label: "Join", link: existing }],
  };
  assert.deepEqual(JSON.parse(JSON.stringify(resolveNavigation(data))), {
    navigation: [{ label: "Join", href: "/join" }, { label: "Members", links: [{ label: "Trip", href: "/pages/trip" }] }],
    footerLinks: [{ label: "Join", href: "/join" }],
  });
  assert.throws(() => resolveNavigation(null), /published Website navigation/);
});

test("old page addresses redirect once to the latest slug, missing pages return not found and collisions fail explicitly", () => {
  const page = { _id: "page", slug: "new-name" };
  assert.equal(selectSitePage([page], "old-name").redirect, "/pages/new-name");
  assert.equal(selectSitePage([page], "new-name").redirect, null);
  assert.equal(selectSitePage([], "missing"), null);
  assert.throws(() => selectSitePage([page, { ...page, _id: "other" }], "old-name"), /More than one/);
});

test("page address validation prevents alias collisions and excludes the document's own draft", async () => {
  const { sitePage } = load("../../studio-pwr-website/schemaTypes/sitePage.ts");
  const validate = sitePage.validation({ custom: (fn) => fn });
  let collisions = 0;
  let params;
  let published = "old-name";
  const client = { withConfig: () => client, fetch: async (query, values) => {
    if (query.startsWith("*")) return published;
    params = values;
    return collisions;
  } };
  const context = { getClient: () => client };
  const page = { _id: "drafts.page", _type: "sitePage", slug: { current: "new-name" }, previousSlugs: ["old-name"] };
  assert.equal(await validate(page, context), true);
  assert.deepEqual(Array.from(params.ids), ["page", "drafts.page"]);
  assert.equal(params.type, "sitePage");
  assert.deepEqual(Array.from(params.addresses), ["new-name", "old-name"]);
  collisions = 1;
  assert.match(await validate(page, context), /already used/);
  assert.match(await validate({ ...page, previousSlugs: ["new-name"] }, context), /must be different/);
  assert.match(await validate({ ...page, previousSlugs: ["/pages/old"] }, context), /lowercase words/);
  published = "forgotten-name";
  assert.match(await validate(page, context), /Add "forgotten-name" to Previous addresses/);
});

test("renders rich pages with captions, downloads, published cards and closed FAQ answers", () => {
  const image = { _type: "contentImage", _key: "photo", alt: "Runners in the woods", caption: "A Tuesday run",
    asset: { _id: "image-test-1400x900-jpg", metadata: { dimensions: { width: 1400, height: 900 } } } };
  const text = (key, value) => ({ _type: "block", _key: key, style: "normal", children: [{ _type: "span", _key: "s", text: value }], markDefs: [] });
  const html = renderToStaticMarkup(EditorContent({ body: [
    text("intro", "Plan a club day out."), image,
    { _type: "contentDownload", _key: "file", title: "Download the guide", file: { asset: { url: "https://cdn.sanity.io/files/5ep6tsbr/production/guide.pdf", originalFilename: "guide.pdf", size: 2048 } } },
    { _type: "contentCards", _key: "cards", heading: "Take part", cards: [
      { _key: "join", title: "Come along", description: "Try a run.", linkText: "Join us", link: existing, image },
      { _key: "draft", title: "Hidden draft card", link: { kind: "page", target: null } },
    ] },
    { _type: "contentFaqs", _key: "faq", heading: "Questions", questions: [{ _key: "q", question: "What should I bring?", answer: [text("answer", "Bring water.")] }] },
  ] }));
  for (const value of ["Plan a club day out.", 'alt="Runners in the woods"', "A Tuesday run", "guide.pdf (2 KB)", 'href="/join"', "Bring water.", "<summary>What should I bring?</summary>"]) assert.ok(html.includes(value), value);
  assert.doesNotMatch(html, /Hidden draft card|<details[^>]* open/);
  assert.throws(() => ContentImage({ image: { ...image, alt: "" } }), /alternative text/);
  assert.throws(() => renderToStaticMarkup(EditorContent({ body: [{ _key: "bad", _type: "contentDownload", title: "Missing file" }] })), /missing its file/);
});

test("structured events use explicit fields and category, while legacy formatted cards remain supported", () => {
  const card = { _key: "race", title: "Club race", description: "Everyone welcome.", linkText: "See the race", link: existing };
  const html = renderToStaticMarkup(StructuredEvents({ article: {
    eventCalendar: { ...card, title: "Calendar", linkText: "View calendar" },
    eventSections: [{ _key: "s", heading: "A renamed section", category: "external", cards: [card] }],
  } }));
  assert.match(html, /A renamed section/);
  assert.match(html, /background-color:#e9dccc/);
  assert.match(html, /Everyone welcome/);
  assert.ok(html.indexOf("Calendar") < html.indexOf("A renamed section"));
  const legacy = { _key: "legacy", _type: "block", style: "normal", children: [{ text: "Old race", marks: ["l"] }], markDefs: [{ _key: "l", href: "/race" }] };
  assert.equal(groupEventBody([legacy])[0].cards[0].title, "Old race");
});

test("renders boxed sections, both image positions and labelled highlights without losing rich text", () => {
  const body = [{ _type: "block", _key: "text", style: "normal",
    children: [{ _type: "span", _key: "s", text: "Bring water.", marks: ["strong"] }], markDefs: [] }];
  const image = { _type: "contentImage", alt: "Club runners", caption: "A club outing",
    asset: { _id: "photo", metadata: { dimensions: { width: 1200, height: 800 } } } };
  const html = renderToStaticMarkup(EditorContent({ body: [
    ...["plain", "sage", "peach"].map((tone) => ({ _type: "contentSection", _key: tone, heading: "Club races", tone, body })),
    ...["left", "right"].map((imagePosition) => ({ _type: "contentTextImage", _key: imagePosition, heading: "Run with us", imagePosition, image, body })),
    ...["information", "reminder", "announcement"].map((kind) => ({ _type: "contentHighlight", _key: kind, kind, body })),
  ] }));
  for (const tone of ["plain", "sage", "peach"]) assert.match(html, new RegExp(`data-tone="${tone}"`));
  for (const position of ["left", "right"]) assert.match(html, new RegExp(`data-image-position="${position}"`));
  for (const label of ["Information", "Reminder", "Announcement"]) assert.ok(html.includes(`>${label}</p>`));
  assert.match(html, /<strong>Bring water\.<\/strong>/);
  assert.match(html, /alt="Club runners"/);
  assert.match(html, /<figcaption>A club outing<\/figcaption>/);
  assert.ok(html.indexOf("Run with us") < html.indexOf('alt="Club runners"'), "text comes before the image in reading order");
  assert.throws(() => renderToStaticMarkup(EditorContent({ body: [
    { _type: "contentTextImage", _key: "broken", body, image: {} },
  ] })), /alternative text/);
});

test("page GROQ resolves aliases, image dimensions, downloads and current reference addresses, and search includes FAQ content", async () => {
  const queries = load("../sanity/lib/queries.ts");
  const block = { _type: "block", _key: "text", children: [{ _type: "span", text: "Bring water" }], markDefs: [] };
  const dataset = [
    { _id: "image", _type: "sanity.imageAsset", metadata: { dimensions: { width: 1200, height: 800 } } },
    { _id: "file", _type: "sanity.fileAsset", url: "https://cdn.sanity.io/files/5ep6tsbr/production/guide.pdf", size: 1000 },
    { _id: "destination", _type: "sitePage", title: "Trip", slug: { current: "new-trip" }, body: [block] },
    { _id: "page", _type: "sitePage", title: "Guide", slug: { current: "guide" }, previousSlugs: ["old-guide"],
      body: [
        { _type: "contentImage", _key: "image", alt: "A club run", asset: { _type: "reference", _ref: "image" } },
        { _type: "contentDownload", _key: "file", title: "Guide", file: { asset: { _type: "reference", _ref: "file" } } },
        { _type: "contentCards", _key: "cards", cards: [{ _key: "trip", title: "Trip", link: { kind: "page", page: { _type: "reference", _ref: "destination" } } }] },
        { _type: "contentFaqs", _key: "faq", questions: [{ _key: "q", question: "What should I bring?", answer: [block] }] },
        { _type: "contentSection", _key: "section", heading: "Club races", tone: "sage", body: [block] },
        { _type: "contentTextImage", _key: "split", heading: "Run with us", body: [block], imagePosition: "left",
          image: { alt: "Club outing", caption: "Tuesday", asset: { _type: "reference", _ref: "image" } } },
        { _type: "contentHighlight", _key: "highlight", kind: "reminder", body: [block] },
      ] },
  ];
  dataset.push({ ...dataset.at(-1), _id: "article", _type: "article", slug: { current: "club-guide" } });
  const pages = await (await evaluate(parse(queries.sitePageQuery), { dataset, params: { slug: "old-guide" } })).get();
  assert.equal(selectSitePage(pages, "old-guide").redirect, "/pages/guide");
  assert.equal(pages[0].body[0].asset.metadata.dimensions.width, 1200);
  assert.equal(pages[0].body[1].file.asset.size, 1000);
  assert.equal(resolveContentLink(pages[0].body[2].cards[0].link), "/pages/new-trip");
  assert.equal(pages[0].body[5].image.asset.metadata.dimensions.height, 800);
  const search = await (await evaluate(parse(queries.searchSitePagesQuery), { dataset })).get();
  assert.equal(search.find((page) => page._id === "page").contentText[3].questions[0].answer, "Bring water");
  for (const query of [queries.articleQuery, queries.pageArticleQuery]) {
    const article = await (await evaluate(parse(query), { dataset, params: { slug: "club-guide", id: "article" } })).get();
    assert.equal(article.body[5].image.asset.metadata.dimensions.width, 1200);
    assert.match(renderToStaticMarkup(EditorContent({ body: article.body })), /data-tone="sage"/);
  }
  const articles = await (await evaluate(parse(queries.searchArticlesQuery), { dataset })).get();
  for (const page of [search.find((page) => page._id === "page"), articles[0]]) {
    for (const index of [4, 5, 6]) assert.equal(page.contentText[index].text, "Bring water");
    assert.equal(page.contentText[5].image.caption, "Tuesday");
  }
});

test("competition conversion retains fixture links and unmarked archive years without mutating legacy content", () => {
  const text = (key, value, style = "normal") => ({ _type: "block", _key: key, style,
    children: [{ _type: "span", _key: `${key}-span`, text: value, marks: [] }], markDefs: [] });
  const race = text("race", "#1 | 5 June | Chelsfield Green | ");
  race.children.push({ _type: "span", _key: "report", text: "Results", marks: ["link"] });
  race.markDefs.push({ _type: "link", _key: "link", href: "https://example.com/results.pdf" });
  const body = [text("fixtures", "2026 FIXTURES", "h2"), text("header", "| Date | Location |"), race,
    text("about", "ABOUT", "h2"), text("info", "Everyone is welcome."),
    text("archive", "PREVIOUS YEARs", "h2"), text("years", " 2025\n\nFirst winner 2024\n\nSecond winner"),
    text("source", "View the original club page")];
  const original = JSON.stringify(body);
  const sections = structureCompetition(body);
  assert.equal(JSON.stringify(body), original);
  assert.deepEqual(sections.map((section) => section.kind), ["fixtures", "content", "archive"]);
  assert.equal(sections[0].fixtures[0].round, 1);
  assert.equal(sections[0].fixtures[0].date, "5 June");
  assert.equal(sections[0].fixtures[0].race, "Chelsfield Green");
  assert.deepEqual(sections[0].fixtures[0].report[0].markDefs, race.markDefs);
  assert.deepEqual(sections[2].years.map((year) => year.year), [2025, 2024]);
  sections[0].heading = "Races to try";
  sections[2].heading = "Past seasons";
  const html = renderToStaticMarkup(StructuredCompetition({ sections, name: "Yacht Races" }));
  assert.match(html, /Round 1/);
  assert.match(html, /Chelsfield Green/);
  assert.match(html, /href="https:\/\/example.com\/results.pdf"/);
  assert.match(html, /2025 Yacht Races/);
  assert.match(html, /First winner/);
  assert.match(html, /Second winner/);
  assert.doesNotMatch(html, /<details[^>]* open|Date \| Location/);
});

test("reports use explicit years and preserve each meeting separately without requiring heading formats", async () => {
  const text = (key, value, style = "normal") => ({ _type: "block", _key: key, style,
    children: [{ _type: "span", _key: `${key}-span`, text: value, marks: [] }], markDefs: [] });
  const body = [text("intro", "Please read the reports."), text("latest", "2026 annual general meeting", "h2"),
    text("link", "Latest report"), text("old", "2025 committee meeting", "h2"), text("minutes", "Earlier minutes"),
    text("old-agm", "2025 annual general meeting", "h2"), text("agenda", "Earlier agenda")];
  const sections = structureReports(body);
  assert.equal(sections.length, 4);
  assert.deepEqual(sections.filter((section) => section.year).map((section) => section.year), [2026, 2025, 2025]);
  sections[1].heading = "Annual meeting";
  const html = renderToStaticMarkup(StructuredReports({ sections }));
  assert.match(html, /<h2>Annual meeting<\/h2>/);
  assert.equal((html.match(/<details/g) || []).length, 1);
  assert.match(html, /<summary>2025 meetings and reports/);
  assert.doesNotMatch(html, /<details[^>]* open|<summary>2026/);
  const queries = load("../sanity/lib/queries.ts");
  const dataset = [{ _id: "reports", _type: "article", title: "Reports", slug: { current: "reports-to-members" },
    body: [text("stale", "Stale legacy text")], reportSections: sections }];
  const search = await (await evaluate(parse(queries.searchArticlesQuery), { dataset })).get();
  assert.equal(search[0].bodyText, "");
  assert.deepEqual(search[0].contentText, []);
  assert.equal(search[0].reportSections[1].text, "Latest report");
  const article = await (await evaluate(parse(queries.articleQuery), { dataset, params: { slug: "reports-to-members" } })).get();
  assert.deepEqual(article.reportSections[2].body, sections[2].body);
});

test("sectioned club pages render separate CMS sections, retain the beginners information card and use shared contact details", async () => {
  const body = [{ _type: "block", _key: "p", style: "normal", children: [{ _type: "span", text: "Published section text", marks: [] }], markDefs: [] }];
  const hero = { eyebrow: "Welcome", headingFirst: "First line", headingHighlight: "Highlighted line", introduction: "Introduction" };
  const link = { label: "Read more", href: "/join" };
  const beginners = { _id: "beginnersPage", _type: "beginnersPage", pageTitle: "Beginners", hero,
    course: { eyebrow: "Course", heading: "Start running", body },
    preparation: { heading: "Getting ready", body, button: { label: "Ask a coach", href: "mailto:coach@example.com" } },
    information: { eyebrow: "Good to know", heading: "Free course", body, link } };
  const html = renderToStaticMarkup(SectionedPageContent({ page: beginners }));
  assert.match(html, /<h2 id="course-information">Start running<\/h2>/);
  assert.match(html, /<h3>Getting ready<\/h3>/);
  assert.match(html, /<aside class="info-box">/);
  assert.match(html, /href="mailto:coach@example.com"/);
  const about = { _id: "aboutPage", _type: "aboutPage", pageTitle: "About", hero,
    story: { eyebrow: "Our story", heading: "Club history", body, button: link },
    contact: { eyebrow: "Contact", heading: "Say hello", beforeEmail: "Email us", afterEmail: ".", link } };
  const contactHtml = renderToStaticMarkup(SectionedPageContent({ page: about }));
  assert.match(contactHtml, /Club history/);
  assert.match(contactHtml, /Email us <a href="mailto:joining@example.com">joining@example.com<\/a>\./);
  const queries = load("../sanity/lib/queries.ts");
  const search = await (await evaluate(parse(queries.searchSectionedClubPagesQuery), { dataset: [beginners, about] })).get();
  assert.equal(search.length, 2);
  assert.equal(search.find((page) => page._type === "beginnersPage").preparation.text, "Published section text");
  assert.equal(search.find((page) => page._type === "aboutPage").story.text, "Published section text");
  assert.throws(() => renderToStaticMarkup(SectionedPageContent({ page: {
    ...beginners, preparation: { ...beginners.preparation, button: { label: "Bad link", href: "javascript:alert(1)" } },
  } })), /published page link/);
});

test("sectioned-page metadata reports missing or mismatched content instead of reverting to code-maintained copy", async () => {
  sectionedPageData = null;
  await assert.rejects(sectionedPageMetadata("beginnersPage"), /could not be found/);
  sectionedPageData = { _type: "aboutPage", hero: {}, pageTitle: "About" };
  await assert.rejects(sectionedPageMetadata("beginnersPage"), /could not be found/);
  sectionedPageData = { _type: "beginnersPage", hero: {}, pageTitle: "New beginners title" };
  assert.equal((await sectionedPageMetadata("beginnersPage")).title, "New beginners title");
});

test("page links reach the fixed section pages but reject unknown ones", () => {
  assert.equal(resolveContentLink(target("sectionPage", "sectionPage-club-documents")), "/explore/club-documents");
  assert.equal(resolveContentLink(target("knowledgeBasePage", "knowledgeBasePage")), "/knowledge-base");
  assert.throws(() => resolveContentLink(target("sectionPage", "sectionPage-unknown")), /no supported website address/);
});

test("video and calendar links embed only recognised providers", () => {
  const youtube = "https://www.youtube-nocookie.com/embed/sKz7Jgdu7c4";
  for (const url of ["https://www.youtube.com/watch?v=sKz7Jgdu7c4&t=10s", "https://youtu.be/sKz7Jgdu7c4?si=x", "https://m.youtube.com/shorts/sKz7Jgdu7c4", youtube]) {
    assert.equal(videoEmbedUrl(url), youtube);
  }
  assert.equal(videoEmbedUrl("https://vimeo.com/123456/abc123"), "https://player.vimeo.com/video/123456?dnt=1&h=abc123");
  for (const url of ["http://youtu.be/sKz7Jgdu7c4", "https://youtube.com.evil.test/watch?v=sKz7Jgdu7c4", "https://www.youtube.com/@club", "javascript:alert(1)", "", null]) {
    assert.equal(videoEmbedUrl(url), null);
  }
  const id = "pwr.onlinecontent@gmail.com";
  const encoded = encodeURIComponent(id);
  for (const value of [id, `https://calendar.google.com/calendar/ical/${encoded}/public/basic.ics`, `https://calendar.google.com/calendar/embed?src=${encoded}`]) {
    const url = new URL(calendarEmbedUrl(value, "schedule"));
    assert.equal(url.origin, "https://calendar.google.com");
    assert.equal(url.searchParams.get("src"), id);
    assert.equal(url.searchParams.get("mode"), "AGENDA");
  }
  for (const value of ["https://evil.test/calendar/embed?src=a@b.com", "https://calendar.google.com/calendar/ical/%zz/public/basic.ics", "not a calendar"]) {
    assert.equal(calendarEmbedUrl(value), null);
  }
});

test("maps, videos and calendars render titled frames and refuse unrecognised links", () => {
  const html = renderToStaticMarkup(createElement(EditorContent, { body: [
    { _key: "map", _type: "contentMap", title: "Start line", address: "Crossway, BR5 1PE" },
    { _key: "video", _type: "contentVideo", title: "Highlights", url: "https://youtu.be/sKz7Jgdu7c4" },
    { _key: "cal", _type: "contentCalendar", title: "Club calendar", calendar: "pwr.onlinecontent@gmail.com", view: "month" },
  ] }));
  assert.match(html, /<iframe title="Start line" src="https:\/\/www\.google\.com\/maps\?q=Crossway%2C%20BR5%201PE&amp;output=embed"/);
  assert.match(html, /<iframe title="Highlights" src="https:\/\/www\.youtube-nocookie\.com\/embed\/sKz7Jgdu7c4"/);
  assert.match(html, /<iframe title="Club calendar"[^>]*mode=MONTH/);
  assert.throws(() => renderToStaticMarkup(createElement(EditorContent, { body: [
    { _key: "bad", _type: "contentVideo", title: "Bad", url: "https://example.com/video" },
  ] })), /recognised address/);
});

test("page descriptions prefer the custom text, fall back to the introduction and add a sharing image", () => {
  const image = { asset: { _id: "image-x" } };
  const custom = composeMetadata({ title: "Safety", seo: { description: " Run safely. ", image }, fallback: "Introduction" }, site);
  assert.equal(custom.description, "Run safely.");
  assert.equal(custom.openGraph.description, "Run safely.");
  assert.equal(custom.openGraph.images.length, 1);
  assert.equal(custom.twitter.card, "summary_large_image");
  assert.equal(composeMetadata({ title: "Safety", seo: null, fallback: "Two\nlines" }, site).description, "Two lines");
  assert.equal(composeMetadata({ title: "Safety", seo: null }, site).description, site.description);
  assert.equal(custom.openGraph.siteName, site.clubName);
});

test("footer wording, meeting place and map link come from Sanity and reject unsafe links", () => {
  const footer = { linksHeading: "Pages", contactHeading: "Write to us", slogan: "Run together.", meetingPlace: "The Rec", meetingArea: "Petts Wood", mapUrl: "https://maps.app.goo.gl/abc", closingLine: null };
  const html = renderToStaticMarkup(createElement(FooterContent, { site, footer }));
  assert.match(html, /Run together\./);
  assert.match(html, />Pages<.*>Write to us<.*© Test Runners/s);
  assert.match(html, /href="https:\/\/maps\.app\.goo\.gl\/abc" aria-label="Find The Rec on Google Maps"/);
  assert.throws(() => renderToStaticMarkup(createElement(FooterContent, { site, footer: { ...footer, mapUrl: "javascript:alert(1)" } })), /HTTPS/);
  assert.throws(() => renderToStaticMarkup(createElement(FooterContent, { site, footer: null })), /could not be found/);
});

test("changing a published address keeps the old one, and changing it back tidies up", () => {
  const plain = (value) => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(addressPatches({ published: "old", current: "new", previous: [] })),
    [{ setIfMissing: [] }, { insert: ["old"], position: "after", path: [-1] }]);
  assert.deepEqual(plain(addressPatches({ published: "old", current: "new", previous: ["old"] })), []);
  assert.deepEqual(plain(addressPatches({ published: "old", current: "old", previous: ["older", "old"] })), [{ unset: [1] }]);
  assert.deepEqual(plain(addressPatches({ published: null, current: "new", previous: [] })), []);
});

test("article addresses resolve old names to the current article, preferring an exact match", async () => {
  const article = (id, slug, previousSlugs) => ({ _id: id, _type: "article", title: id, slug: { current: slug }, previousSlugs, layout: "records", body: [] });
  const dataset = [article("moved", "club-bests", ["club-records", "clash"]), article("exact", "clash")];
  const { articleQuery } = load("../sanity/lib/queries.ts");
  const find = async (slug) => (await evaluate(parse(articleQuery, { params: { slug } }), { dataset, params: { slug } })).get();
  const moved = await find("club-records");
  assert.deepEqual([moved._id, moved.slug, moved.layout], ["moved", "club-bests", "records"]);
  assert.equal((await find("clash"))._id, "exact");
  assert.equal(await find("missing"), null);
});

test("structured records show unclaimed rows, fastest markers, result links and distance or selection headings", () => {
  const html = renderToStaticMarkup(StructuredRecords({ sections: [
    { _key: "info", _type: "recordSection", kind: "content", heading: "Club records", body: [] },
    { _key: "5k", _type: "recordSection", kind: "results", measure: "time", heading: "5K", results: [
      { _key: "a", category: "F Senior", name: "Alex", result: "00:18:00", fastest: true, event: "Gravesend 5k", resultsUrl: "https://example.com/5k", date: "29-04-2021" },
      { _key: "b", category: "F Over 70", fastest: false },
    ] },
    { _key: "far", _type: "recordSection", kind: "results", measure: "distance", heading: "Longest run", results: [] },
    { _key: "kent", _type: "recordSection", kind: "selections", heading: "Kent", selections: [{ _key: "c", name: "Sam", event: "Essex 20", competition: "Inter Counties", date: "2017" }] },
  ] }));
  assert.match(html, /<td>00:18:00 <strong>#<\/strong><\/td><td><a href="https:\/\/example\.com\/5k">Gravesend 5k<\/a><\/td>/);
  assert.match(html, /<td>F Over 70<\/td><td><em>Currently unclaimed<\/em><\/td>/);
  assert.match(html, /<th scope="col">Distance<\/th>/);
  assert.match(html, /<th scope="col">Competition<\/th>.*<td>Inter Counties<\/td>/);
  assert.equal(html.match(/<details[^>]* open=""/g).length, 1);
});
