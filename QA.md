# Sarg Architect | Release report

## Studio, editorial and consent release · 14 December 2026

Local production preview on port 3100. Current scope includes ten concept projects, ten services, nine articles and eighteen studio FAQs. Earlier entries below describe previous builds.

- Production build, content, floor geometry and camera route checks passed. The crawl verified 42 canonical pages, internal destinations, sitemap coverage and address schema. Chromium checked 360px page widths. The WCAG-tagged axe run reported no violations on 17 sampled pages. Consent controls and an article also passed separate axe checks. These are automated checks with no certification of accessibility.
- Chromium, Firefox and WebKit passed the main reduced-motion flows. Chromium tested mobile and desktop filters, gallery, enquiry drafts, meeting choices, stage navigation, material palettes, project comparison and searches. All ten project walkthroughs passed sampled software WebGL navigation checks. Homepage reload, menu scrolling, delayed tour fallback and the no-script homepage checks passed.
- The live map displayed a Titanium Heights pin. Separate tests covered permission blocking, saving, revoking across tabs, expiry, reloads and unavailable storage. Intercepted GTM and enquiry tests checked consent, event redaction, conversion and withdrawal. npm audit --omit=dev reported zero known vulnerabilities at test time.
- Before publishing, verify the origin, hosting logs, retention and service wording with the studio. Confirm policy language with counsel. Test the verified mail sender and inbox if enabling server delivery. Review any live analytics container and automatic data collection before enabling it. Public deployment, live email delivery, real analytics accounts, indexing and physical-device performance were outside this local verification.


13 December 2026 · Local production build · Windows · Node 24.22.3

## Continuous walkthroughs · 14 December 2026

The production build checked nine continuous paths at 10,001 points each against model-space walls, windows, furniture footprints and water. Each named stop resolves to its intended room. The sampled Chromium WebGL checks covered all nine routes, including selection, scrolling past the scene and navigating back to a room from a plan. The earlier pages use a different wrapper, so the three older studies were verified separately after correcting the handoff selector. Canopy House uses the existing home tour. Its project page passed a forward and reverse chapter test and navigation to plans. Tests ran under software WebGL, without physical device frame-rate measurements. These geometric checks do not certify construction clearances.

## Six featured concepts · 14 December 2026

The local production build passed geometry checks across eight plans. They check room rectangles, connections, stair alignment, fixture footprints and the referenced WebP assets. These checks do not validate architectural clearances, construction or regulations.

The crawl covered 32 routes. Chromium, Firefox and WebKit passed the reduced-motion site flows. Chromium axe scans found no reported violations on eight sampled pages including the index and Saffron Fold. Playwright with Chromium software WebGL tested all six project pages at alternating desktop and phone widths. The checks sampled forward movement, drag input, the view selector, scroll handoff and returning to 3D from a selected room. All eight plans were exercised. The 57 views were not individually audited on physical devices. No live indexing, ranking or field performance results are implied.

## Canopy House · three-bedroom concept

The production build and mock enquiry checks passed. The crawl covered 26 pages and checked drawing and PDF links. Chromium, Firefox and WebKit passed the reduced-motion navigation tests. The seven Chromium axe samples included the Canopy House project and returned no violations.

Run `node tests/plan-check.mjs` against the local production server to verify drawing switching, image decoding, the download response and page width. Passed at 390 and 1440 pixels. Both reduced-motion screenshot comparisons passed. The drawings describe the virtual design only. No engineering or local approvals have been obtained.

## Earlier furnished 13-stop tour

The production build and 26-page crawl passed. The Chromium software WebGL run sampled 16 desktop positions and checked label bounds, label overlap, visibility controls, reverse travel, the terrace hand-off and skip link. The mobile viewport run checked nine additional stops for label bounds and verified the bedroom and staircase. The local preview sheet is reports/contactsheet.jpg. Updated desktop and phone reduced-motion screenshot comparisons passed. Chromium, Firefox and WebKit passed the reduced-motion regression flows and the seven Chromium axe samples had zero violations. The earlier Lighthouse figures below predate the additional furniture, textures and rooms. Physical device performance remains unverified.

## Original eight-stop tour tests

The updated homepage has a continuous two-storey model with an eight-chapter camera path. Chromium with software WebGL passed forward and reverse scrolling, the final hand-off to the studio, mobile resizing, chapter checks and the skip link. Reviewed 16 sampled camera positions. The updated reduced-motion home baselines passed on desktop and mobile. Browser regression checks passed on Chromium, Firefox and WebKit with reduced motion. Live 3D performance and graphics on physical phones remain unverified.

### Eight-stop homepage measurement

The first tour run on simulated mobile with Chromium software WebGL scored 69 for performance with 4,532 ms total blocking time. OffscreenCanvas rendering in a dedicated worker brought the following local run to 99 performance, 100 accessibility, 100 best practices and 100 SEO with 0.76 s LCP, 0.00146 CLS and 103 ms total blocking time. See reports/tour-worker.json. These are single runs with a cached local image optimiser. They measure page startup, not tour frame rate. Device graphics capabilities affect interactive rendering. Unsupported WebGL falls back to the exterior image.

## Mobile Lighthouse before the tour revision

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 100 | 100 | 100 | 100 | 0.75 s | 0.00073 | 14 ms |
| Projects | 98 | 100 | 100 | 100 | 2.39 s | 0.00026 | 21 ms |
| Contact | 100 | 100 | 100 | 100 | 0.75 s | 0 | 58 ms |

Lighthouse CLI with Playwright Chromium and default mobile simulation on localhost, without live third-party tags. Final single runs, rounded. Initial Home scored 86 for performance and 96 for accessibility with 540 ms blocking time. Replaced a low-contrast entry fade with motion, sized the logo, fixed heading levels and prioritised portfolio imagery. Measurements vary with host load and caching. These results do not establish field INP, real device frame rates or WCAG conformance. Raw local outputs are in reports/home.json, reports/projects.json and reports/contact.json.

## Verified

- [x] Production build, content validation and strict TypeScript compilation. All 26 content URLs returned 200 with one H1, unique titles, canonical URLs, linked navigation and parseable JSON-LD. Checked sitemap coverage, missing-page 404 and legacy blog 308.
- [x] Playwright Chromium, Firefox and WebKit at 390 × 844 with reduced motion. Reduced-motion opening, Escape dismissal, mobile menu, commercial filter, concept selection, enquiry preselection, gallery keyboard navigation. No uncaught page errors during these flows.
- [x] Chromium WebGL canvas and mode controls including compare, explode, night, walk-through, orbit and wireframe. Visual review of desktop, mobile and mobile model. Home screenshot regression at 390 × 844 and 1440 × 900 returned zero mean channel difference on this machine. All 26 pages checked for horizontal overflow at 360 px.
- [x] axe automated WCAG A and AA rules through 2.2 on home, projects, contact, FAQ, architecture service, Canopy House and process at mobile width. Zero reported violations on this sample.
- [x] Schema.org validator checked actual JSON-LD snippets for Home, Architecture, Canopy House, FAQ and the briefing article. Each returned zero errors and zero warnings. Person, VideoObject, reviews and full local listing markup are withheld until matching verified material exists.
- [x] Mocked route tests covered provider acceptance, rejection, invalid origin, honeypot, missing configuration and rate limit. No live mail sent. npm audit reported zero known vulnerabilities at test time. CSP presence checked on crawled pages. No independent penetration test performed.
- [x] Isolated mock GTM browser run confirmed no tag before opt-in, a page view, a consultation conversion after a mocked success, exclusion of test name, email and message from the data layer, and opt-out on reload.

## Implementation and launch checklist

| Area | Implemented | Remaining verification or input |
| --- | --- | --- |
| Brand and motion | Supplied logo, favicon, social card, custom type, responsive navigation, image reveals and scroll effects | Studio approval of naming and visual direction |
| 3D | Interactive schematic massing, orbit and zoom, entry camera, exploded layers, lighting, wireframe comparison, animated zone diagrams | Exact building walkthroughs, measured plans and photoreal material models require approved project assets |
| Content | All requested page types, six services, four concepts, three articles, eight FAQs and process stages | Approve copy and dates, replace illustrations with documented commissions and supply team bios and publication permissions |
| Editorial workflow | Validated file-managed content, reusable components and build workflow | Configure private source access and reviews. No browser CMS, role dashboard or enquiry archive |
| Local discovery | Ahmedabad page, studio email, metadata, contact schema and configurable listing fields | Confirm street address, phone, WhatsApp, Maps and Google Business Profile. Add genuine reviews only with approval |
| Technical search | Static pages, canonical URLs, social metadata, structured data, sitemap, redirects, robots and verification fields | Google Rich Results code test requested login. Repeat signed in, then test public URLs and verify Search Console and Bing after deployment |
| Enquiries | Native validation, project and service selection, server validation, Resend adapter and email draft fallback | Verify sending domain, production mailbox delivery, retention and consultation scheduling. No live calendar reservation |
| Measurement | Consent control, GA4 or GTM adapter, interaction events, errors and Web Vitals | Configure real property, event triggers and retention. Verify conversions and campaign attribution against live accounts |
| Privacy and security | Policy drafts, headers, no enquiry database, honeypot, request limit and instance-local throttling | Owner and legal review, shared edge limits, trusted proxy, TLS, access controls and incident monitoring |
| Performance and accessibility | Responsive WebP, local fonts, deferred WebGL, reduced motion, native dialogs, semantic markup and lab checks | Test physical devices, assistive technology, high zoom, colour contrast over final photography and real-world 75th percentile vitals |
| Deployment | Lockfile, environment example and [deployment guide](README.md) | Hosting, credentials, public release, live indexing and uptime checks |

The existing public website has not been changed.
