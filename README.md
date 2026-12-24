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

On the Member events page, a paragraph or top-level list item containing only a link appears as a coloured card. Links within other text remain inline.

On Reports to members, keep each meeting heading as a Heading 2 beginning with its four-digit year (for example, `2026 annual general meeting`), with its links underneath. Keep headings for the same year together. The newest year is shown automatically; earlier years appear in expandable sections. Put page-wide text before the first meeting heading.

The website needs `NEXT_PUBLIC_SANITY_PROJECT_ID=5ep6tsbr` and `NEXT_PUBLIC_SANITY_DATASET=production` in its `.env.local` and hosting environment. Published content is public and does not require a token. Run `npm run typegen` in the Studio after changing its schema or the site's Sanity queries.

In Studio, knowledge base articles are grouped by their Category field. Articles without a recognised category remain available under Uncategorised and All articles. These groups do not restrict access or change website URLs.

The main navigation groups the existing pages by audience and topic. The `/explore/*` index pages are maintained in code and link to published Sanity articles; member pages are public, not login-protected.

Website search includes published Sanity articles, the Homepage and the public pages maintained in code. If a new code-maintained page is added, include it in `app/search/static-pages.tsx` so it can be found.

Club arrangements and event dates should be confirmed before publishing.
