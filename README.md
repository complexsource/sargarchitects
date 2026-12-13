# Sarg Architect

Next.js App Router, TypeScript, React, Three.js and locally served Manrope and Cormorant Garamond. The home page opens with a scroll-driven 3D tour of Canopy House. The project studies are illustrative. Review [QA and release checklist](QA.md) before publishing.

See [Search launch and migration](SEARCH-LAUNCH.md) for production verification, account setup, hosting and rollback details.

## Studio and privacy settings

The studio address and external place URL live in content/studio.json. Contact and Ahmedabad use the same enquiry form, directions destination and map permission. The email draft mode opens the visitor’s mail application. Server delivery prefers Hostinger SMTP, then Resend. A form checks /api/enquiry for availability and falls back to a local draft if neither is configured. A successful send means the studio message was accepted by the outgoing server. Confirmation failure is displayed separately to avoid resubmitting the studio enquiry.

For a Windows preview, use PowerShell from the project directory. Run .\mail-local.ps1 connect to verify the mailbox password over TLS and store it encrypted using Windows DPAPI in the user's local application data outside the site. Run .\mail-local.ps1 verify to check access again. Keep the public canonical URL at https://www.sargarchitects.design and start with .\mail-local.ps1 preview for a localhost-only preview. Never copy the encrypted file to the host. The script starts the server with SMTP_USER and SMTP_PASS set only for that process and its children. Use a dedicated sending mailbox in production if you want to avoid giving the app access to a shared inbox.

components/Consent.tsx stores independent maps and measurement preferences under sarg.preferences.v1 in local storage for 180 days. A missing, expired or malformed value blocks optional loads. Settings sync between tabs. A new preference schema should use a new versioned key. Keep the Google Tag Manager container limited to the stated analytics purposes. Check vendor settings, external services and mailbox retention against components/Policies.tsx before publishing.

Edit the reading list through content/insights.json. Maintain the topic filters in Explore.tsx when reordering FAQs, the project image indexes in lib.ts and the per-service notes in Editorial.tsx when changing service slugs. The Insights, services and project URLs are built from the content. Run the crawl after slug changes.

## Run on Windows

Use Node 24 and npm. In PowerShell run the following from the project root.

```powershell
npm.cmd ci
Copy-Item .env.example .env.local
npm.cmd run dev
```

Copy the example only on initial setup. Open http://localhost:3000. Stop the development server before creating a production preview. For local server-side mail use ENQUIRY_ORIGIN=http://localhost:3100 or the Windows preview script. Leave it unset in production.

```powershell
npm.cmd run build
npm.cmd start -- -p 3100
```

In a second terminal run these checks. Tracking uses a separate local development server on 3196, fake identifiers and intercepted requests. Run it with that port free and no other development server running in this checkout.

```powershell
npx.cmd playwright install chromium firefox webkit
npm.cmd test
npm.cmd run test:search
node tests/visual.mjs
node tests/tour.mjs
node tests/services.mjs
node tests/editorial.mjs
node tests/portfolio.mjs
node tests/canopy-detail.mjs
node tests/reload.mjs
node tests/tracking.mjs
npm.cmd audit
```

Regenerate mobile texture variants with npm.cmd run textures:mobile after changing the source WebP textures. The tests expect the current ten concepts and their category names. Change fixtures when replacing them. Review new previews before accepting changed screenshots with node tests/visual.mjs --update.

## Architecture and editing

- app/page.tsx composes the home experience. app/[...path]/page.tsx statically builds the other pages. catalog.ts holds the client catalogue. lib.ts assembles the route index used for static parameters, metadata and the sitemap. Unknown paths return 404.
- components/Ui.tsx holds navigation, hero, controls, portfolio and forms. components/Shared.tsx owns structured data and shared server components. app/style.css defines colour, layout, type, responsive rules and reduced motion. Use .wrap for content margins, .split for two columns, .grid for projects and .pill or .line for actions.
- Run `python tests/plans.py` with ReportLab, Pillow, pypdf and Poppler's pdftoppm installed to regenerate the three Canopy House drawings, their PDF and the website schedules. Coordinate changes with components/house.ts. All sizes are virtual design assumptions.
- components/Tour.tsx maps native scroll distance to 21 chapters. components/tourGuide.ts lists chapter names, scroll stops, descriptions and the world coordinates of furniture labels. Each detail follows its anchor as the camera moves. The renderer checks partition occlusion and limits the screen to two labels on desktop and one on narrow screens. components/tour.worker.ts handles off-thread rendering where available. components/house.ts defines the two-storey house, sliding entrance, garden, reflective water, furniture, texture mapping and camera splines. Edit the route and chapter stops together. Regenerate the loading frame using node tests/poster.mjs with the preview running. The project detail viewer is separate. Reduced-motion visitors can opt in. Without WebGL the opening still links directly to the studio.
- Local tour textures are WebP conversions of CC0 Poly Haven assets [Qwantani Sunset](https://polyhaven.com/a/qwantani_sunset), [Teak Veneer](https://polyhaven.com/a/teak_veneer), [Concrete Wall 004](https://polyhaven.com/a/concrete_wall_004), [Plastered Wall](https://polyhaven.com/a/plastered_wall) and [Marble 01](https://polyhaven.com/a/marble_01). The extended tour also uses [Rough Linen](https://polyhaven.com/a/rough_linen), [Quatrefoil Jacquard Fabric](https://polyhaven.com/a/quatrefoil_jacquard_fabric), [Brown Leather](https://polyhaven.com/a/brown_leather), [Terrazzo Tiles](https://polyhaven.com/a/terrazzo_tiles), [Wood Floor](https://polyhaven.com/a/wood_floor) and [Stone Tiles 03](https://polyhaven.com/a/stone_tiles_03). The cloth maps were converted to neutral tones before tinting.
- components/Model.tsx loads scene.ts only near the viewport. The procedural model uses no external textures or GLB downloads. The renderer draws on changes, eases camera and floor changes, scales pixel density, pauses offscreen and disposes resources on unmount. The schematic SVG remains available when WebGL fails.
- Editing uses versioned JSON files. No public admin panel or database is exposed. Restrict repository edits and deployment secrets to authorised staff, use MFA, protected branches and review previews before merging. Use a private repository, retain the lockfile and restore an earlier deployment if a release fails.
- Edit content/studio.json for navigation, business information, hero, services, projects, team, process and FAQs. Services use ordered fields for slug, name, introduction, approach, deliverables, question, answer and image index. Team entries have name and role. Use only approved profiles.
- The six featured concepts live in content/collection.ts. Arc Residence, Earth Gallery and Still Garden use content/earlier.ts. Rooms use metres from the back-left corner. Edges, openings and furniture come from components/spaces.ts. The continuous camera paths in components/walk.ts use the same coordinates. An optional stop code selects the room index, adding ten upstairs. Run `npx tsx tests/walk.ts` to check routes against walls, fixtures and water. StudyPlans and collectionScene render the same geometry. Edit the room data before changing plan symbols or meshes. Run `node tests/collection.mjs` to generate the portfolio images directly from the models, or pass a zero-based project index to render one. The production build checks layout geometry. With the local server running, `node tests/portfolio.mjs` tests these nine interactive tours and furnished drawings.
- Project slugs map to public/SLUG.webp. Provide alt text, category, linked service slug, idea, detail, materials and four plan zone names. Keep the first four positions stable because the models, service images and article images refer to zero-based indexes. The four original studies use scene.ts. The current shared schematic and labels must be replaced with approved drawings and status before describing real work. Do not remove concept labels from illustrative content.
- Edit content/pages.json for page headings and introductions. Edit content/insights.json for articles. Use ISO publication dates, an image index and heading/paragraph pairs. The initial publication and modification dates are equal. Update the date handling in Shared.tsx and the byline for subsequent revisions. Long-form page copy, footer and policies live in the page templates.
- Run node content/validate.mjs before previewing. Build runs it automatically. Review all links and metadata after changes. For an existing slug change, add a permanent redirect in next.config.mjs. Use approved photographs and maintain rights and attribution records.
- The original [studio logo](https://www.sargarchitects.design/static/media/sarg-logo.a980dc5b555121da2dd4a3ea9bc51eaa.svg) is in public/logo.svg. The header displays this SVG in white. The tour loader preserves its original colours. app/icon.png derives from the arch. public/share.jpg is the branded 1200 × 630 social image. Four WebP concept renders were generated for this implementation. Font licences are in the respective Fontsource packages.

## Launch and operations

1. Create a managed Next.js deployment or run npm ci, npm run build and npm start on a Node 24 host behind HTTPS. Static-only hosting cannot serve the enquiry route. Configure the production origin without a trailing slash at build and runtime. The default is https://www.sargarchitects.design. Redirect the alternate hostname to that origin at the edge. Protect previews with authentication and keep them out of search.
2. Set variables from .env.example through the platform secret manager. Set SMTP_USER to the full Hostinger mailbox address and SMTP_PASS to its password. Never prefix secrets with NEXT_PUBLIC_. Restart the Node server after secret changes. Set NEXT_PUBLIC_SITE_URL to the canonical HTTPS origin without a trailing slash before building. Alternatively configure Resend with MAIL_FROM and RESEND_API_KEY and leave SMTP settings empty. Confirm delivery to the studio mailbox, reply handling and failed-delivery alerts before launch. With no complete provider configuration the form prepares an email in the visitor’s mail app. Consultation times are confirmed manually.
3. Configure a trusted proxy to overwrite TRUSTED_IP_HEADER, strip spoofable forwarded values and enforce a 12 KB request limit. The route checks origin and JSON, validates fields, checks a honeypot and limits each hashed network identifier to five attempts per ten minutes per process. Apply a shared edge limit for replicated or serverless deployments. Keep request bodies out of logs. Restrict mailbox access and document retention and deletion practices with the owner.
4. Use the host CDN for immutable Next assets and image optimisation. Retain the configured headers. The CSP permits inline framework scripts and styles, so consider nonce-based dynamic rendering or a tested hash strategy if stronger script restrictions are needed. Test tag changes against CSP. Check dependency advisories and rotate secrets regularly.
5. Set either NEXT_PUBLIC_GA_ID for direct measurement or NEXT_PUBLIC_GTM_ID for Tag Manager. GTM wins if both exist. In GTM configure a Google tag and custom event triggers. Avoid duplicate automatic page views or form tracking. Disable collection of form fields and sensitive query parameters. Review vendor retention and consent requirements for actual markets.
6. Events include page_view, view_project, view_service, scroll_depth, engaged_visit, consultation_click, request_start, consultation_request, generate_lead, email_draft, email_click, phone_click, whatsapp_click, tour_chapter, tour_complete, model_view, frontend_error and web_vital. Only count successful consultation_request and generate_lead as sent leads. Verify sources, consent withdrawal and single-event delivery in Preview and DebugView. Email drafts do not prove delivery.
7. Set GOOGLE_VERIFICATION and BING_VERIFICATION to the verification meta content values. Verify domain ownership, submit /sitemap.xml, inspect canonical URLs and run the [Rich Results Test](https://search.google.com/test/rich-results) after DNS cutover. Robots permits public pages for ordinary and AI crawlers. Review this policy with the studio. No ranking or citation outcome is guaranteed.
8. The [studio profile](https://www.linkedin.com/company/sarg-architects-design) supplied Ahmedabad, Gujarat, the business email and listed practice areas. Confirm the exact brand spelling, enquiry inbox, street address, business listing, public team information, phone and WhatsApp opt-in. Use international format with + for phone and digits only for WhatsApp. Set map to the verified HTTPS Google Maps place URL. Both location pages use the supplied Titanium Heights address. Update the postal code in Shared.tsx and the text in Policies.tsx when moving. LocalBusiness and ProfessionalService are gated on a street address.
9. Review policies, processor agreements and terms against actual business practice with qualified local counsel. Approve content and artwork, set publication dates, smoke test on physical devices and retain a rollback deployment. Monitor uptime, provider bounces, search coverage and field Core Web Vitals after release.

## Search intent

| Search need | Primary page | Supporting content |
| --- | --- | --- |
| Architect or interior designer in Ahmedabad | Home and /ahmedabad | Local consultation and service links |
| House design, home renovation, commercial architect | Matching service pages | Scope, deliverables, questions and concepts |
| Landscape design, courtyard design and visualisation | Matching service pages | Garden article, model and gallery |
| Architect fees, timeline, preparing a brief | /faq and /process | Brief guide and consultation |
| Shading and energy-efficient homes | /insights/shading-a-home | Residential and climate guidance |

This is an intent map, with no volume estimates. Query research included [home briefing guidance](https://designirl.in/guides/how-to-brief-an-architect) and [passive solar design guidance](https://www.energy.gov/energysaver/passive-solar-home-design). Refine the map using actual Search Console queries and qualified enquiries. Add location pages only for confirmed service areas.
