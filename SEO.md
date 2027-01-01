# Pyramid Innovations SEO scorecard

## January 1, 2027 · second Semrush scan

The 20:29 report for `pyramid-recreation.vercel.app` scored 38 overall, 85% on-page, 70% technical, 0% off-page and 0% social. Canonical, sitemap and description checks passed. Speed measurements were still processing. The scan predates the following local changes.

- All six pages now include LinkedIn and Instagram in the footer and organization schema. These are the only requested social profiles. The checker may continue recommending other networks.
- The homepage now answers questions about placement audits, training hours and student projects. Moving service illustrations into cacheable SVGs reduced the initial HTML from 50,104 to 48,080 characters despite the added content.
- The build checks schema identifiers, internal references, contact details and profile links. The report did not name the invalid field. Recheck with the live validator after publication.
- The site has one English version. Add reciprocal hreflang links if localized versions become available.
- Backlink metrics were unavailable. No new authority score or post-change SEO score has been measured.

## January 2027 audit follow-up

The January 1 Semrush report tested `https://pyramid-recreation.vercel.app` and scored that deployment 33 overall, 75% on-page and 60% technical. Backlinks and referring domains were unavailable. These figures predate the local changes below.

The production build now uses the tested hostname for canonical links, structured data, sitemap entries and the robots sitemap URL. If moving to the institute domain, set `VITE_SITE_URL` to the final HTTPS origin before building and redirect the old URLs to their matching pages.

Local checks across all six routes found one H1 per page, descriptions of 111–122 characters and no horizontal overflow in Chrome at 320 CSS pixels. The phone homepage displayed a short wordmark reveal without requesting Three.js. The course, college and company rows each render one set in static HTML and add looping copies near the viewport.

After publication, check the homepage in Schema Markup Validator and the five inner pages in Rich Results Test. The audit did not identify which structured data field failed. Submit the matching sitemap in Search Console and rerun the same mobile audit for blocking time and responsiveness. The older Lighthouse numbers below describe previous builds.

For referral links, offer partner placement offices a direct link to the published curriculum or a relevant approved campus story when they report on a training programme. Track referring domains separately from technical checks.

## Mobile follow-up · 30 December 2026

The local redesign now renders all six main headings visibly with JavaScript disabled. The production build checks for a heading inside the main region. Chrome layout checks at 320, 390, 430 and 1280 CSS pixels found no document-level horizontal overflow. These tests used emulation, not physical phones.

| Mobile homepage in Lighthouse 12.8.2 | Previous build | Updated build |
| --- | ---: | ---: |
| Performance | 45 | 63 |
| Accessibility | 96 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| First contentful paint | 4.0 s | 1.9 s |
| Largest contentful paint | 5.5 s | 3.0 s |
| Total blocking time | 1,210 ms | 2,970 ms |
| Cumulative layout shift | 0 | 0 |
| Transferred resources | 1,772 KiB | 564 KiB |

The standard phone homepage uses a scroll-driven SVG diagram. Desktop still loads the interactive Three.js pyramid. Shared fonts are served locally, the wordmark is cached separately, and the largest photographs and platform previews have WebP versions.

**Open performance issue.** The page paints earlier, but blocking time increased. Both single-run lab tests flagged a slower-than-expected CPU. Inspect the two longest tasks (1,015 ms and 872 ms, both attributed to the document) in a Chrome performance trace before assigning a cause. Repeat on representative phones and measure interactions with the menu, stage list and course controls.

The results below describe the original audit. No public deployment or new site-wide score is implied.

## Original audit

**29 December 2026 · Local six-page build 76/100 · Live homepage Lighthouse SEO 100/100**

The most important finding is a deployment difference. The [public homepage](https://www.pyramidinnovations.co.in/) serves a different version. Only one of the six planned URLs returned HTTP 200 on the public domain. The homepage Lighthouse score covers a small set of checks on one URL. It cannot establish whether the other pages are available, indexed or ranking.

## What is live

| Direct request | Public www host | Local production preview |
| --- | --- | --- |
| / | 200, no canonical or JSON-LD in the initial HTML | 200 with both |
| /programs, /platforms, /testimonials, /founder, /contact | All five returned 404 with and without trailing slashes | All five clean URLs returned 200 |
| [robots.txt](https://www.pyramidinnovations.co.in/robots.txt) | 404 | 200, allows crawling and points to sitemap |
| [sitemap.xml](https://www.pyramidinnovations.co.in/sitemap.xml) | 404 | 200, six URLs |
| Preferred host | Root domain redirects to www with HTTP 308 | Canonical URLs and sitemap use the root domain |

These are direct requests for the redesigned site's paths. The live homepage uses section links, so the five 404s show a gap in rollout, not necessarily five broken menu links. A missing robots.txt alone does not mean crawling is blocked.

## Local build score by category

I used the [Claude SEO audit weights](https://github.com/AgriciDaniel/claude-seo/blob/63e1a5905c709e2149f0143d6c29b67892baa140/skills/seo-audit/SKILL.md) and a manual checklist. Each non-performance row has five checks worth 20 points each. Performance uses the local mobile Lighthouse lab score. The weighted result is **75.5/100**, rounded to **76**. This is a readiness estimate for the redesign. The public six-page version cannot be scored on the same basis yet.

| Category | Score | Weight | Passed checks | Remaining checks |
| --- | ---: | ---: | --- | --- |
| Technical SEO | 80 | 22% | Six successful routes, working sitemap, crawler instructions, correct missing-page status | Make main content visible without JavaScript |
| Content quality | 80 | 23% | Clear audience, specific training hours, practical project examples, named founder | Publish a date range and evidence for headline outcome figures |
| On-page SEO | 80 | 20% | Unique titles, unique descriptions, one H1 per page, links to all key pages | Match canonical URLs to the final public host |
| Structured data | 100 | 10% | Parseable JSON-LD on all pages, organization, website, page entities and named founder | All five basic checks passed. Rich-result eligibility was not tested |
| Performance | 45 | 10% | No layout shift in the local run | Reduce rendering delay and long JavaScript tasks |
| AI search readiness | 60 | 10% | Identifiable organization, named expert, specific programme facts | Expose content without scripts and cite independent evidence for outcomes |
| Images | 60 | 5% | Local image paths resolve, alt attributes present, lazy loading used | Reserve image dimensions consistently and reduce large preview files |

The checklist measures implementation. A schema score of 100 covers only the five checks listed. AI readiness does not measure mentions in AI answers.

## Mobile Lighthouse measurements

One Chrome run per homepage using Lighthouse 12.8.2. The local run flagged a slower-than-expected CPU. Compare results cautiously and repeat after deployment on the same host.

| Metric | Live homepage | Local homepage |
| --- | ---: | ---: |
| Lighthouse SEO | 100 | 100 |
| Performance | 62 | 45 |
| Accessibility | 95 | 96 |
| Best practices | 100 | 100 |
| First contentful paint | 2.7 s | 4.0 s |
| Largest contentful paint | 3.1 s | 5.5 s |
| Total blocking time | 770 ms | 1,210 ms |
| Cumulative layout shift | 0.167 | 0 |

The local run estimated 1.35 seconds of potential savings from render-blocking resources and 119 KiB of unused JavaScript. Lighthouse also flagged the decorative footer wordmark at 1.44 to 1 contrast. Prioritize readable text and interactive controls when reviewing contrast.

## What cannot be scored yet

| Area | Score | Evidence needed |
| --- | --- | --- |
| Off-page SEO and backlinks | Unscored | Export referring domains, linked pages and anchor text from Search Console or a backlink provider. Check whether named college partners link to relevant programmes. Logos on this site are not inbound links. |
| Local search | Unscored | Verify eligible business profiles, contact consistency, location information and genuine reviews for Hyderabad and Pune. |
| Indexing and organic visibility | Unscored | Check URL Inspection, indexing reports, queries, clicks, impressions and CTR in Search Console. |
| Real-user Core Web Vitals | Unscored | Obtain field LCP, INP and CLS from CrUX or Search Console. Lab blocking time cannot substitute for INP. |

These areas are excluded from the weighted estimate. Missing data earns neither zero nor full credit.

## Improvements in priority order

1. **Fix the release before publishing.** In Chrome with JavaScript disabled, all six local pages had an empty main region. Each H1 was inside a hidden React suspense fragment with ID `S:0`. The earlier check counted tags without testing visibility. Resolve lazy routes before generating static markup in `src/entry-server.jsx` and `src/App.jsx`. Add a build test that disables scripts and checks for a visible H1, body copy and links inside main on every route.
2. **Align the domain and deploy the complete build.** If the current redirect stays, set `VITE_SITE_URL=https://www.pyramidinnovations.co.in` before building. Check that every sitemap entry returns 200 directly and matches its canonical. Verify the sitemap and robots file on the public host before submitting to Search Console.
3. **Improve mobile loading.** Review the 861 KB main bundle and 574 KB Three.js chunk before compression. Defer nonessential animation work, simplify the repeated inline logo SVG and load only critical font weights early. Repeat three mobile tests and compare the median.
4. **Improve images.** Of 120 image occurrences across the six HTML files, 103 lacked explicit width and height attributes. This includes repeated carousel items. Verify CSS aspect ratios before changing them. Start with the CompetenZee and CampusEZee previews, both over 1 MB. Generate responsive WebP or AVIF versions where they reduce transfer size.
5. **Make individual programmes easier to find.** The platforms page initially exposes only CampusEZee as a product H2. Give all five products accessible descriptions and headings. On the programmes page, make each track's syllabus available without selecting a tab. Create separate URLs only when each track has enough distinct material to stand alone.
6. **Strengthen trust and off-page evidence.** Explain the time period and counting method behind 100K+ students and 400+ companies. With partner permission, publish a college case study with a named cohort, baseline, training delivered and measured result. Invite the college to reference it from its placement department page.

## Publishing Pyramid Innovations

Run `npm ci` and `npm run build` with Node 22. Publish the contents of `dist` at the domain root. The default canonical origin is https://pyramid-recreation.vercel.app, the host tested in the January audit. To change it, set `VITE_SITE_URL` to your public HTTPS origin before building.

Serve each directory's index.html at its clean URL (for example, /programs should serve /programs/index.html). Configure missing routes to serve /404.html with HTTP status 404. Disable any blanket SPA rewrite to the home page. Enable compression for HTML, SVG, CSS and JavaScript.

Run `npm run preview` to check the generated site locally. On production, check the six URLs in /sitemap.xml with JavaScript disabled and confirm /robots.txt points to the correct domain. Verify the property in Google Search Console and submit the sitemap after publishing.

When adding pages, register each route in App.jsx and PageMetadata.jsx. The build generates the sitemap from the same list and checks for a single H1, canonical URL, description and JSON-LD graph.
