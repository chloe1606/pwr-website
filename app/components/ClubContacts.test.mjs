import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const source = readFileSync(new URL("./ClubContacts.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
}).outputText;

function loadContacts(getData) {
  const exports = {};
  runInNewContext(compiled, {
    exports,
    require: (name) => name === "@/sanity/lib/live"
      ? { sanityFetch: async () => ({ data: getData() }) }
      : name === "@/sanity/lib/queries" ? { clubContactsQuery: "contacts" } : require(name),
  });
  return exports;
}

test("uses the current CMS email across membership, trial and footer links", async () => {
  let data = { membershipEmail: "membership@example.com", membershipRole: "Membership Secretary", trialEmailSubject: "A trial & a question" };
  const contacts = loadContacts(() => data);
  const first = await contacts.getClubContacts();
  assert.equal(first.trialHref, "mailto:membership%40example.com?subject=A%20trial%20%26%20a%20question");
  data = { ...data, membershipEmail: "new@example.com", membershipRole: "Joining team", additionalContacts: [{ _key: "captain", role: "Club captain", name: "A Runner", email: "captain@example.com" }] };
  const membership = renderToStaticMarkup(await contacts.MembershipContact());
  const footer = renderToStaticMarkup(await contacts.FooterContacts());
  assert.match(membership, /mailto:new%40example\.com/);
  assert.match(membership, /Joining team: new@example\.com/);
  assert.match(footer, /mailto:new%40example\.com/);
  assert.match(footer, /Club captain \(A Runner\): captain@example\.com/);
  assert.doesNotMatch(footer, /membership@example\.com/);
});

test("reports missing or invalid published contacts instead of using a fallback", async () => {
  await assert.rejects(loadContacts(() => null).getClubContacts(), /published Club contacts/);
  const invalid = loadContacts(() => ({ membershipEmail: "not an email", membershipRole: "Membership", trialEmailSubject: "Trial" }));
  await assert.rejects(invalid.getClubContacts(), /invalid email/);
});
