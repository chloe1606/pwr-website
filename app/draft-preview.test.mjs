import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import ts from "typescript";

function load(path, imports) {
  const exports = {};
  const compiled = ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  runInNewContext(compiled, { exports, require: (name) => {
    if (!(name in imports)) throw new Error(`Unexpected import: ${name}`);
    return imports[name];
  }, Response, URL, TextEncoder, ReadableStream, console });
  return exports;
}

test("public reads remain published and cached; authenticated draft reads are fresh and never touch the public cache", async () => {
  let preview = false;
  const calls = [];
  const { sanityFetch } = load("../sanity/lib/live.ts", {
    "next/cache": { revalidateTag: () => {} },
    "next/headers": { draftMode: async () => ({ isEnabled: preview }) },
    "next-sanity/live": { defineLive: (config) => {
      assert.equal(config.serverToken, false);
      assert.equal(config.browserToken, false);
      return { sanityFetch: async (options) => {
        calls.push({ public: options });
        return { data: { title: "Published title" }, tags: ["public-cache"] };
      } };
    } },
    "./client": { client: {} },
    "./preview": { getPreviewClient: () => ({ fetch: async (query, params, options) => {
      calls.push({ draft: { query, params, options } });
      return { title: `Draft title ${calls.length}` };
    } }) },
  });
  assert.equal((await sanityFetch({ query: "page" })).data.title, "Published title");
  assert.equal(calls[0].public.perspective, "published");
  preview = true;
  assert.equal((await sanityFetch({ query: "page" })).data.title, "Draft title 2");
  assert.equal((await sanityFetch({ query: "page" })).data.title, "Draft title 3");
  assert.equal(calls[1].draft.options.perspective, "drafts");
  assert.equal(calls[1].draft.options.cache, "no-store");
  assert.equal(calls[1].draft.options.stega, false);
  assert.equal(calls.filter((call) => call.public).length, 1);
});

test("live draft relay rejects anonymous users and forwards only change signals, cleaning up on disconnect", async () => {
  let enabled = false;
  let observer;
  let unsubscribed = 0;
  const { GET } = load("./api/draft-mode/live/route.ts", {
    "next/headers": { draftMode: async () => ({ isEnabled: enabled }) },
    "@/sanity/lib/preview": { getPreviewClient: () => ({ live: { events: (options) => {
      assert.equal(options.includeDrafts, true);
      return { subscribe: (callbacks) => { observer = callbacks; return { unsubscribe: () => { unsubscribed++; } }; } };
    } } }) },
  });
  assert.equal((await GET(new Request("http://localhost/api/draft-mode/live"))).status, 401);
  enabled = true;
  const abort = new AbortController();
  const response = await GET(new Request("http://localhost/api/draft-mode/live", { signal: abort.signal }));
  assert.equal(response.headers.get("cache-control"), "private, no-store, no-transform");
  const reader = response.body.getReader();
  await reader.read();
  observer.next({ type: "message", tags: ["private-tag"], id: "private-id" });
  assert.equal(new TextDecoder().decode((await reader.read()).value), "data: change\n\n");
  abort.abort();
  assert.equal((await reader.read()).done, true);
  assert.equal(unsubscribed, 1);
});

test("exiting preview requires a same-origin POST, clears the cookie and redirects to the public homepage", async () => {
  let disabled = 0;
  const { POST } = load("./api/draft-mode/disable/route.ts", {
    "next/headers": { draftMode: async () => ({ disable: () => { disabled++; } }) },
    "next/server": { NextResponse: { redirect: (url, status) => new Response(null, { status, headers: { location: url.toString() } }) } },
  });
  const rejected = await POST(new Request("http://localhost/api/draft-mode/disable", { method: "POST", headers: { origin: "https://other.example" } }));
  assert.equal(rejected.status, 403);
  assert.equal(rejected.headers.has("set-cookie"), false);
  const response = await POST(new Request("http://localhost/api/draft-mode/disable", { method: "POST", headers: { origin: "http://localhost" } }));
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "http://localhost/");
  assert.equal(disabled, 1);
});
