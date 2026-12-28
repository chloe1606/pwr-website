# Petts Wood Runners website

A public information site built with Next.js, TypeScript, Tailwind CSS and the App Router.

Inner-page titles use smaller, fluid typography at screen widths of 700px and below. Long words wrap rather than clipping; desktop heading sizes remain unchanged.

Linked 3D cards are clickable across their full surface, without a visible arrow or Read more/Read article link; they press in slightly on hover. Each has one keyboard-accessible link and a descriptive accessible name; CMS link text remains part of that name. The knowledge base repeats its first six card colours.

Original-site webpage links are replaced by internal destinations or removed when they only link back to the same content. The Beginners updates link targets its course information section. Original-site PDF downloads remain available by request; this cleanup does not move or delete them, and existing drafts are left untouched.

Club records uses expandable distance/representative sections with accessible, horizontally scrollable tables; the first distance opens initially. Record holders, times, venues, dates, fastest-time markers and result links come from separate rows in Sanity (see **Editing club records** below). Club awards uses annual-category cards, expandable criteria and nomination guidance, plus a timetable derived from the dates in that guidance. No winners or dates are invented. Both retain unrecognised content and links, and require no Sanity content migration or Studio deployment. Edit their existing articles under Members → Records and awards. Website code deployment is required to enable these layouts on Cloudflare.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` to check the site.

## Sanity content

The standalone Studio is in the sibling `../studio-pwr-website` directory. Run `npm install` and `npm run dev` there, then open [http://localhost:3333](http://localhost:3333). The Studio uses project `5ep6tsbr` and the public `production` dataset. Edit and publish the Homepage document to update its text, cards and club photo. Add alternative text when changing the photo. Published knowledge base articles appear at `/knowledge-base`. The Member events and Petts Wood 10K articles also supply the content of `/events` and `/petts-wood-10k` respectively. Weekly runs, Joining information, Beginners, About the club and Club contacts have their own singleton editors. The section pages, Knowledge base heading and Footer are edited in Sanity too (see **Section pages, footer and search descriptions** below).

**Beginners** has four separate, labelled editing boxes: **Page heading and introduction**, **Small steps, good company**, **Before you begin**, and **Good to know card**. Each contains only the text and links for that part of the website. **About the club** has three: **Page heading and introduction**, **Our story**, and **Get in touch card**. Collapse a box to focus on another section. Headings, rich text and links are editable; their website layout stays fixed. The About email comes from Club contacts, not a separate email field. Both pages support draft preview, page references and search. Their initial content was copied from the existing code and checked against its exact rendered HTML. Deploy the updated website once before relying on these edits on Cloudflare.

**Weekly runs** controls the page headings, Tuesday information, meeting-point box, training cards and further-information link. **Joining information** controls the first-Tuesday guide, membership fees, eligibility, beginners link and button text. Both retain their existing layouts. Rich-text lists, bold text and links are supported; keep the first-Tuesday steps as a numbered list. A blank main-button link means email the membership contact; otherwise use a website path or HTTPS URL.

**Members → Membership details** expands the former Joining and membership article, retaining `/knowledge-base/joining-and-membership`. Its six separately editable Content sections cover joining/renewal, fees and the membership year, second-claim membership, England Athletics affiliation, benefits and practical notes. Information was checked against the original membership page on 27 December 2026. The application form is linked directly; bank account details are not stored here, and members are directed to the Membership Secretary for payment instructions. Joining information now links to this internal page. Review both pages when fees change; existing drafts were left untouched. These content and menu updates use the existing schema and need no Studio or Cloudflare code deployment.

**Club contacts** is the shared source for the membership email and contact role used by Joining information, About and the footer. The trial-run email subject is editable here too. Optional additional contacts appear in the footer; committee article content remains editable separately. Search reads the published Weekly runs and Joining information documents, not snapshots of their old code. The new Studio and website must be deployed once to enable this setup; subsequent content edits only need Publish. Missing published singleton documents are reported as errors rather than replaced with hardcoded content.

Only the Homepage's first heading line is required. Leave the highlighted and last lines blank for a single heading such as "Come for a run"; empty lines are not displayed. Changes to Studio field validation require redeploying the hosted Studio, as well as deploying any accompanying website code changes.

Member events combines club competitions and external races on `/events`: **Club races & challenges** contains Grand Prix, Yacht Races and Fun runs; **Races & leagues** contains Assembly League and Kent Fitness League, with the calendar separately. The former `/explore/club-races` and `/explore/leagues` pages permanently redirect here and are no longer separate menu or search entries. The individual league articles remain published.

Member events now has **Calendar box** and **Member event sections** fields. Edit each card's title, description, button text and page picker directly; no special bold/link formatting is needed. Each section has a heading, introduction and activity type. Within-club cards are sage and external cards are peach, even if you rename the headings. The calendar stays first. The article Summary supplies the opening sentence. Existing formatted body cards are retained for compatibility until the updated website is deployed, but hidden from the editor when structured sections exist. Legacy cards remain supported on documents without structured sections. The old `/knowledge-base/member-events` address redirects to `/events`.

### Creating pages and editing menus

In **All pages → Website pages**, create a page, enter its title and generate its **Page address**. Add an introduction and page content, then Publish. Pages appear at `/pages/your-address` and in website search. Content supports paragraphs, headings, lists and links, plus images with required alternative text and optional captions, downloadable documents, linked cards with optional images, and expandable FAQs. Image cropping and focal points are supported. Uploaded downloads should be public documents, never sensitive information or video.

Changing a page or article address fills in **Previous addresses** with the old one automatically, and publishing is blocked if it is missing. Old addresses permanently redirect to the current one. Keep all previous addresses; validation prevents duplicates and addresses already used by other pages, including their old addresses. Page references automatically follow address changes.

Website pages and knowledge base articles share the same **Page content** blocks. Add a **Content section** for a heading and rich text, choosing plain, sage or peach in its **Layout** tab. Add **Text beside an image** for text, an image with alternative text and an optional caption; choose left or right on desktop. Phones always show text first, then the image. Use a **Highlight box** for information, a reminder or an announcement, with an optional heading and rich text. Each new block opens on **Content**, with optional layout choices and sensible defaults. Drag blocks to reorder them. Colours, spacing, typography and responsive behaviour stay controlled by the website.

Sections and highlight boxes accept headings, paragraphs, lists and links, without nested layout blocks. Their text and image captions are included in search. Existing article formatting, Grand Prix sections and report archives remain supported alongside the new blocks. Member events continues to use its separate structured event fields. Deploy the updated Studio and website once before using these blocks on the public website; Studio deployment alone does not update Cloudflare.

In **Website settings → Website navigation**, edit or reorder the main menu and footer links. Main-menu items can be single links or dropdowns. For a destination, choose **A page or article in Sanity**, **An existing website page**, or **An external website** (HTTPS only). The existing-page picker covers code-maintained pages and standard club routes. Publish the destination first, then publish the menu. Desktop and mobile use the same main-menu data. References to unpublished or removed pages are hidden, and dropdowns with no visible links are omitted. Weak references allow a page to be unpublished without blocking the operation. Missing published navigation configuration is an error, not a hardcoded fallback.

The initial menu and event fields were seeded from the existing site without changing destinations or copy. Deploy the updated website once to enable new pages, structured event fields and CMS menus; publishing Studio content does not deploy Cloudflare code.

### Draft preview

Open **Preview** in Studio, or expand **Used on … pages** in a document and select a location. The deployed Studio currently previews `http://localhost:3000`, so run the website locally with `npm run dev`. Only your own computer can reach this address. Preview supports Homepage, articles, Website pages, Weekly runs, Joining information, Beginners, About the club, Club contacts and Website navigation; code-maintained pages retain their existing content.

The bottom **Draft preview — unpublished content** bar confirms that preview is active. Draft changes update automatically through a server-side event relay; **Refresh preview** also refetches the current draft. In Studio, return to **Structure** to leave Preview. When opening a preview in a separate browser tab, **Exit preview** clears preview mode and returns to the public homepage. This button is hidden inside Studio because Presentation keeps its iframe in preview mode. The Preview tool shows the site beside its editor; click-to-edit field overlays are not enabled, and content remains free of stega characters.

`/api/draft-mode/enable` uses Sanity's `defineEnableDraftMode` to validate a temporary preview URL secret before setting the draft cookie. Secure cross-site cookies are enabled for the Studio iframe (Chromium treats localhost as trustworthy). If your browser blocks preview cookies, follow the helper's cookie-access prompt or open the preview in a new tab. Unauthenticated requests to the live-draft relay receive `401`; exiting preview requires a same-origin POST. Preview pages are marked `noindex, nofollow`.

`SANITY_API_READ_TOKEN` is a server-only Viewer token with draft access, stored in the ignored `.env.local`. The local token expires on 26 March 2027; replace it before then. Viewer can read drafts and other datasets in the project, so never expose this value in browser code, public environment variables, Studio configuration or Git. Published requests continue to use the existing tokenless, tagged-fetch cache. Draft requests bypass the cache and use the token only on the server. The relay forwards only a change signal, not documents, tokens or Sanity sync tags.

Cloudflare preview has not been enabled. To support other editors remotely, provision a separate server-side preview token as a Worker secret, change the Studio's preview URL to the deployed HTTPS website, and deploy both apps. Never copy the local token into Studio or a `NEXT_PUBLIC_*` variable.

**Reports to members** has a **Meetings and reports** editor. Add one item per meeting, enter its title and year, and add its document links or notes. No heading format is needed. Leave the year blank for general information. Keep same-year meetings together; the latest year is shown and previous years are collapsed automatically.

Articles with the **Competition** page layout (Grand Prix and Yacht Races) have **Competition sections**, and a **Competition short name** used on previous-year boxes. Add or reorder separate information, fixture or previous-years sections. Section headings are ordinary labels, not instructions to the website. A fixture has separate Round, Date / timing, Race / location and optional report/results links. Previous years have individual year numbers and rich-text results or winners. The website supplies the raised sections, fixture rows, quick links and collapsed archives.

Existing copy and links were converted without replacing the original Page content. Published documents and existing drafts are converted independently; unpublished draft changes are never included in the published document. The old body is hidden once structured fields exist, but retained for the previously deployed website and legacy rendering. Search uses the new fields, not the stale old body. Ordinary articles and the existing structured Member events editor remain unchanged. Deploy the updated website to Cloudflare before relying on these edits on the public site.

The repeatable conversion is `scripts/structure-articles.mjs`. Run it through the sibling Studio's authenticated CLI: `npx sanity exec ../pwr-website/scripts/structure-articles.mjs --with-user-token -- snapshot /absolute/path/source.json`, then use `apply` and `verify` with the same snapshot. It targets only competition/report articles, snapshots both published and draft versions, skips documents already converted, rejects revisions changed since the snapshot and patches all versions atomically. Never commit source snapshots or credentials.

Where we meet uses the Sanity article with slug `location`. Its directions and meeting information remain editable in Studio. The **Map address** field controls the responsive, lazy-loaded Google Map, without an API key; **Google Maps directions link** controls the directions button and must begin with `https://`. Both fields are required for this article and hidden on other articles. If the meeting location changes, update the map address, directions link and article text together, then Publish. Deploy the updated Studio and website once to enable these fields; subsequent map edits do not require deployment. No other article receives this map layout.

The website uses Sanity project `5ep6tsbr` and dataset `production` by default (`sanity/env.ts`). Set `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` only to use different ones. Published content is public and does not require a token. Run `npm run typegen` in the Studio after changing its schema or the site's Sanity queries.

### Site details, page layouts and club records

- **Website settings → Site details** holds the club name, logo (also the browser tab icon), the button at the top of every page, the homepage browser title, the general Google description and the usual small labels. Pages and articles can override their small label. Footer headings are in **Footer**.
- **Page layout** on an article chooses its special boxes and editors: Competition, Records tables, Meetings and reports, Club awards, People with photos, or Location with a map. Layouts no longer depend on the page address. The list is in `app/article-layouts.ts`, shared with the Studio.
- **Old article addresses** redirect to the current one. `/knowledge-base/` addresses for Member events and Petts Wood 10K go to `/events` and `/petts-wood-10k`.

#### Editing club records

Open **Members → Records and awards → Club records**, then **Records**. Choose a distance and click a row to update the age category, record holder, time or distance, venue, results link and date. Turn on **Fastest overall** for the # marker, or leave the record holder blank to show “Currently unclaimed”. County and country selections have their own rows. The old text version stays in the article's hidden Page content and is not shown.

### Section pages, footer and search descriptions

- **Section pages** (Member information, Club kit and perks, Safety and leaders’ guidance, Records and awards, Club documents): open the page's folder and choose **Overview**, or use **All pages → Club pages**. Edit the heading, introduction and cards; drag cards to reorder. Their addresses are fixed in `app/explore/section-pages.ts`, shared with the Studio. Use a Website page for a new one.
- **Knowledge base heading**: under **All pages → Club pages**. Article cards appear automatically.
- **Footer**: **Website settings → Footer** holds the slogan, meeting place, map link and closing line. The email comes from Club contacts and links from Website navigation.
- **Homepage buttons**: each has a page picker beside its text. A button is hidden if its page is unpublished.
- **Google and social media**: an optional box on every page and article for a description and sharing image. A blank description uses the introduction or summary, then the site-wide description in `app/layout.tsx`.
- **Map, Video and Calendar** blocks can be added to Page content. Maps need only an address; videos accept YouTube or Vimeo links; calendars accept a public Google Calendar ID, embed link or iCal link. `app/embed-links.ts` checks these in both the Studio and website, so other sites cannot be embedded.

Studio's main folders automatically follow the **published website menu**, including its labels and order. Publishing navigation changes updates the folders without redeploying Studio; draft menu changes do not reorganise them. Single-link menu items also have a folder containing their page editor. Member events contains its Overview, Calendar and the linked competitions and leagues, grouped using its published section headings. Resource folders such as Club documents contain the articles linked by the website's existing index pages; each also has an Overview, where its heading, introduction and cards are edited. External links open a clearly labelled menu-link editor, not an editor for the external website.

**All pages** keeps All articles, Website pages and the standard Club pages accessible, including unlinked pages and drafts. **Website settings** contains Website navigation and shared Club contacts. There is no separate top-level Knowledge base folder in Studio, but the website's searchable Knowledge base page, all content documents, categories and URLs remain unchanged. Category does not control the new folders. If navigation cannot load, the sidebar explicitly reports that its menu folders are unavailable while retaining the library and settings for recovery.

The initial navigation groups pages by audience and topic. Member events and Ballot place criteria are in the Members menu, alongside member information and resources; the calendar is linked from Member events rather than the menu, and there is no separate Club events menu. Desktop and mobile share these links. The `/explore/*` section pages are edited in Sanity and link to published pages; member pages are public, not login-protected.

The former Welcome to PWR article is unpublished and retained as a Sanity draft. Its old `/knowledge-base/welcome-to-pwr` URL permanently redirects to `/about`.

Website search includes published Sanity articles, the Homepage, Weekly runs, Joining information, Beginners, About the club, Website pages (including cards and FAQ answers), the section pages and the Knowledge base heading. Event-card search uses the structured fields rather than the retained legacy body.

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

For Cloudflare Workers Builds, set the root to this repository's root, the build command to `npm run build:cloudflare` (plain `npm run build` does not create the Worker), and the deploy command to `npx opennextjs-cloudflare deploy`. Pushes to `main` update the live site. Other branches run `npx wrangler preview`, which publishes a separate preview using the `previews` block in `wrangler.jsonc`; keep that block in step when adding bindings. No build variables are needed for published content. Select a supported Node.js version in the build settings.

Alternatively, `npm run deploy` builds and deploys from a logged-in terminal. Neither the cache bucket nor the deployed Worker is created by installing dependencies.

Add the deployed origin to Sanity's CORS allowlist for Live Content API access. Verify a published Sanity edit updates the deployed site before switching the club's domain. See the [OpenNext setup](https://opennext.js.org/cloudflare/get-started) and [caching guide](https://opennext.js.org/cloudflare/caching).
