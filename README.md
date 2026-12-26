# Petts Wood Runners website

A public information site built with Next.js, TypeScript, Tailwind CSS and the App Router.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` to check the site.

## Sanity content

The standalone Studio is in the sibling `../studio-pwr-website` directory. Run `npm install` and `npm run dev` there, then open [http://localhost:3333](http://localhost:3333). The Studio uses project `5ep6tsbr` and the public `production` dataset. Edit and publish the Homepage document to update its text, cards and club photo. Add alternative text when changing the photo. Published knowledge base articles appear at `/knowledge-base`. The Member events and Petts Wood 10K articles also supply the content of `/events` and `/petts-wood-10k` respectively. Weekly runs, Joining information and Club contacts have their own singleton editors. About, Beginners and the remaining index pages are maintained in code.

**Weekly runs** controls the page headings, Tuesday information, meeting-point box, training cards and further-information link. **Joining information** controls the first-Tuesday guide, membership fees, eligibility, beginners link and button text. Both retain their existing layouts. Rich-text lists, bold text and links are supported; keep the first-Tuesday steps as a numbered list. A blank main-button link means email the membership contact; otherwise use a website path or HTTPS URL.

**Club contacts** is the shared source for the membership email and contact role used by Joining information, About and the footer. The trial-run email subject is editable here too. Optional additional contacts appear in the footer; committee article content remains editable separately. Search reads the published Weekly runs and Joining information documents, not snapshots of their old code. The new Studio and website must be deployed once to enable this setup; subsequent content edits only need Publish. Missing published singleton documents are reported as errors rather than replaced with hardcoded content.

Only the Homepage's first heading line is required. Leave the highlighted and last lines blank for a single heading such as "Come for a run"; empty lines are not displayed. Changes to Studio field validation require redeploying the hosted Studio, as well as deploying any accompanying website code changes.

Member events combines club competitions and external races on `/events`: **Club races & challenges** contains Grand Prix, Yacht Races and Fun runs; **Races & leagues** contains Assembly League and Kent Fitness League, with the calendar separately. The former `/explore/club-races` and `/explore/leagues` pages permanently redirect here and are no longer separate menu or search entries. The individual league articles remain published. Keep these section headings and links in the Member events Sanity article. A paragraph or top-level list item containing only a link appears as a coloured card; links within other text remain inline.

For a Member events card with a description, use a top-level list item with a bold title first, plain description text, and a single link at the end whose text is the call to action. Keep description text unformatted. The two section headings above give their cards sage and peach colours respectively. A link to `/knowledge-base/calendar` renders as a compact calendar box; keep it first in the article body to show it near the top. Its title, description and link text use the same card format. The article Summary supplies the opening sentence.

On Reports to members, keep each meeting heading as a Heading 2 beginning with its four-digit year (for example, `2026 annual general meeting`), with its links underneath. Keep headings for the same year together. The newest year is shown automatically; earlier years appear in expandable sections. Put page-wide text before the first meeting heading.

Grand Prix articles (`grand-prix` or `grand-prix-YYYY`) use raised boxes for their Heading 2 sections and a quick-links navigation. Fixture paragraphs in the format `#1 | 25 January | Race name | Race Report` display as readable rows, preserving report links. Under a Heading 2 named `Previous years`, use a Heading 2 containing only the year, or a bold year on its own, followed by that year's content. Each archived year is collapsed by default; existing inline bold year markers are also supported. All content and links remain editable in Sanity.

Where we meet uses the Sanity article with slug `location`. Its directions and meeting information remain editable in Studio. The **Map address** field controls the responsive, lazy-loaded Google Map, without an API key; **Google Maps directions link** controls the directions button and must begin with `https://`. Both fields are required for this article and hidden on other articles. If the meeting location changes, update the map address, directions link and article text together, then Publish. Deploy the updated Studio and website once to enable these fields; subsequent map edits do not require deployment. No other article receives this map layout.

The website needs `NEXT_PUBLIC_SANITY_PROJECT_ID=5ep6tsbr` and `NEXT_PUBLIC_SANITY_DATASET=production` in its `.env.local` and hosting environment. Published content is public and does not require a token. Run `npm run typegen` in the Studio after changing its schema or the site's Sanity queries.

In Studio, knowledge base articles are grouped by their Category field. Articles without a recognised category remain available under Uncategorised and All articles. These groups do not restrict access or change website URLs.

The main navigation groups the existing pages by audience and topic. Member events and Ballot place criteria are in the Members menu, alongside member information and resources; the calendar is linked from Member events rather than the menu, and there is no separate Club events menu. Desktop and mobile share these links. The `/explore/*` index pages are maintained in code and link to published Sanity articles; member pages are public, not login-protected.

The former Welcome to PWR article is unpublished and retained as a Sanity draft. Its old `/knowledge-base/welcome-to-pwr` URL permanently redirects to `/about`.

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
