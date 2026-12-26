# Petts Wood Runners website

A public information site built with Next.js, TypeScript, Tailwind CSS and the App Router.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` to check the site.

## Sanity content

The standalone Studio is in the sibling `../studio-pwr-website` directory. Run `npm install` and `npm run dev` there, then open [http://localhost:3333](http://localhost:3333). The Studio uses project `5ep6tsbr` and the public `production` dataset. Edit and publish the Homepage document to update its text, cards and club photo. Add alternative text when changing the photo. Published knowledge base articles appear at `/knowledge-base`. The Member events and Petts Wood 10K articles also supply the content of `/events` and `/petts-wood-10k` respectively. Other pages remain in code.

Only the Homepage's first heading line is required. Leave the highlighted and last lines blank for a single heading such as "Come for a run"; empty lines are not displayed. Changes to Studio field validation require redeploying the hosted Studio, as well as deploying any accompanying website code changes.

On the Member events page, a paragraph or top-level list item containing only a link appears as a coloured card. Links within other text remain inline.

On Reports to members, keep each meeting heading as a Heading 2 beginning with its four-digit year (for example, `2026 annual general meeting`), with its links underneath. Keep headings for the same year together. The newest year is shown automatically; earlier years appear in expandable sections. Put page-wide text before the first meeting heading.

Where we meet uses the Sanity article with slug `location`. Its directions and meeting information remain editable in Studio. The **Map address** field controls the responsive, lazy-loaded Google Map, without an API key; **Google Maps directions link** controls the directions button and must begin with `https://`. Both fields are required for this article and hidden on other articles. If the meeting location changes, update the map address, directions link and article text together, then Publish. Deploy the updated Studio and website once to enable these fields; subsequent map edits do not require deployment. No other article receives this map layout.

The website needs `NEXT_PUBLIC_SANITY_PROJECT_ID=5ep6tsbr` and `NEXT_PUBLIC_SANITY_DATASET=production` in its `.env.local` and hosting environment. Published content is public and does not require a token. Run `npm run typegen` in the Studio after changing its schema or the site's Sanity queries.

In Studio, knowledge base articles are grouped by their Category field. Articles without a recognised category remain available under Uncategorised and All articles. These groups do not restrict access or change website URLs.

The main navigation groups the existing pages by audience and topic. The `/explore/*` index pages are maintained in code and link to published Sanity articles; member pages are public, not login-protected.

Website search includes published Sanity articles, the Homepage and the public pages maintained in code. If a new code-maintained page is added, include it in `app/search/static-pages.tsx` so it can be found.

Club arrangements and event dates should be confirmed before publishing.

## Cloudflare deployment

`wrangler.jsonc` targets the `pettswoodrunners` Worker. Its `WORKER_SELF_REFERENCE` service must match that name, including any deployment name override.

The OpenNext adapter builds the website into `.open-next`. Use Node.js 22.19 or newer and run:

```bash
npm ci
npm run build:cloudflare
npm run preview
```

`npm run dev` uses the standard Next.js development server and its local cache. The application does not access Cloudflare bindings directly, so this workflow does not initialise the Workers runtime or its Durable Objects.

`preview` runs the built site in the local Workers runtime, with local cache storage and the Cloudflare bindings; it does not deploy. Use it to test Worker-specific behaviour. Generated Cloudflare types can be refreshed with `npm run cf-typegen`.

Before the first deployment, enable R2 in the target Cloudflare account and create the cache bucket:

```bash
npx wrangler login
npx wrangler r2 bucket create pettswoodrunners-cache
```

These commands are manual deployment prerequisites, not part of the build. If a suitable bucket already exists, change `bucket_name` in `wrangler.jsonc` instead. R2, Durable Objects and Cloudflare Images can incur usage charges; review the account's plans before deploying.

The configuration uses R2 for incremental caching, Durable Objects for revalidation and tag invalidation, and the Images binding for Next.js image optimization. Cache interception stays disabled.

The site uses standard Next.js tagged-fetch caching through Sanity's `defineLive`, not Cache Components or Partial Prerendering. The deployed Worker's live-revalidation response hung with Cache Components enabled. Keep `cacheComponents`, `partialPrefetching`, and `"use cache"` disabled unless that runtime issue is resolved and content refresh is tested.

`SanityLive` listens for published changes in open browsers. Its server action validates the incoming tags with `parseTags` and expires matching fetch-cache entries immediately with `revalidateTag(tag, { expire: 0 })` before refreshing. The default stale-while-revalidate action regenerated the homepage from old fetch data in local Workers testing. Published content edits do not normally require deployment; deploying this caching change does. Live events are not a server-side webhook: without a connected browser, there is no guaranteed refresh interval. The local preview can render published content without a CORS entry, but Sanity's browser-side live updates require an allowed origin.

For Cloudflare Workers Builds, set the root to this repository's root, the build command to `npm run build:cloudflare`, and the deploy command to `npx opennextjs-cloudflare deploy`. Add `NEXT_PUBLIC_SANITY_PROJECT_ID=5ep6tsbr` and `NEXT_PUBLIC_SANITY_DATASET=production` under **Build variables and secrets**; runtime values are supplied by `wrangler.jsonc`. Select a supported Node.js version in the build settings.

Alternatively, `npm run deploy` builds and deploys from a logged-in terminal. Neither the cache bucket nor the deployed Worker is created by installing dependencies.

Add the deployed origin to Sanity's CORS allowlist for Live Content API access. Verify a published Sanity edit updates the deployed site before switching the club's domain. See the [OpenNext setup](https://opennext.js.org/cloudflare/get-started) and [caching guide](https://opennext.js.org/cloudflare/caching).
