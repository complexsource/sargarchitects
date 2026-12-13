import assert from "node:assert/strict";
import { get } from "node:http";
import { mkdir, writeFile } from "node:fs/promises";
const host = process.env.TEST_SITE || "http://localhost:3100",
  site = "https://www.sargarchitects.design";
const robots = await (await fetch(host + "/robots.txt")).text();
assert(robots.includes("Sitemap: " + site + "/sitemap.xml"));
assert(!/Disallow: \/\s*$/m.test(robots));
const xml = await (await fetch(host + "/sitemap.xml")).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (x) => new URL(x[1]),
);
assert(urls.length >= 81);
const slugs = new Set(urls.map((u) => u.pathname));
assert.equal(slugs.size, urls.length);
const routes = [],
  types = {},
  photos = new Set();
for (const url of urls) {
  assert.equal(url.origin, site);
  const response = await fetch(host + url.pathname, {
    redirect: "manual",
    headers: { "user-agent": "OAI-SearchBot" },
  });
  assert.equal(response.status, 200, url.pathname);
  const html = await response.text(),
    head = html.split("</head>")[0],
    main = html.split('<main id="main">')[1]?.split("</main>")[0];
  assert(main, url.pathname);
  assert(
    !head.includes("localhost") && !head.includes("noindex"),
    url.pathname,
  );
  const image = head.match(/property="og:image" content="(.*?)"/)?.[1];
  assert(image?.startsWith(site + "/"), url.pathname);
  photos.add(new URL(image).pathname);
  const canonical = head.match(/rel="canonical" href="([^"]+)"/)?.[1];
  assert.equal(new URL(canonical).href, url.href);
  const graph = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
  )["@graph"];
  for (const g of graph)
    for (const t of [g["@type"]].flat()) types[t] = (types[t] || 0) + 1;
  assert(!JSON.stringify(graph).includes("localhost"));
  const description = head.match(
    /<meta name="description" content="(.*?)"/,
  )?.[1];
  const title = head.match(/<title>(.*?)<\/title>/)?.[1];
  assert(title && description);
  routes.push({ url: url.href, title, description, image });
}
for (const f of photos)
  assert((await fetch(host + f, { method: "HEAD" })).ok, f);
for (const [key, value] of Object.entries({
  BlogPosting: 30,
  Service: 15,
  CreativeWork: 10,
  LocalBusiness: 81,
}))
  assert(types[key] >= value, key);
for (const [from, to] of Object.entries({
  "/index.html": "/",
  "/about-us": "/about",
  "/contact-us": "/contact",
  "/blog": "/insights",
  "/portfolio": "/projects",
})) {
  const r = await fetch(host + from, { redirect: "manual" });
  assert.equal(r.status, 308);
  assert.equal(new URL(r.headers.get("location"), host).pathname, to);
}
if (host.startsWith("http://localhost:")) {
  for (const path of ["/", "/services/architecture?utm_source=guide"]) {
    const r = await new Promise((resolve, reject) =>
      get(host + path, { headers: { host: "sargarchitects.design" } }, (r) => {
        r.resume();
        resolve(r);
      }).on("error", reject),
    );
    assert.equal(r.statusCode, 308);
    assert.equal(new URL(r.headers.location).href, site + path);
  }
}
await mkdir("reports", { recursive: true });
await writeFile(
  "reports/search-inventory.json",
  JSON.stringify({ host, site, types, routes }, null, 2),
);
console.log(
  routes.length,
  "canonical pages, social images, redirects and structured data passed",
  types,
);
