import { chromium, webkit, firefox } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("reports", { recursive: true });
const host = process.env.TEST_SITE || "http://localhost:3100";
const xml = await (await fetch(host + "/sitemap.xml")).text();
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]));
assert(urls.length >= 81);
const descriptions = new Set();
const hrefs = new Set(),
  titles = new Set();
for (const u of urls) {
  const res = await fetch(host + u.pathname),
    html = await res.text();
  assert.equal(res.status, 200);
  assert(res.headers.has("content-security-policy"));
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, u.pathname);
  assert(
    html.includes('rel="canonical" href="' + u.href.replace(/\/$/, "") + '"'),
    u.pathname,
  );
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert(desc && !descriptions.has(desc), u.pathname);
  descriptions.add(desc);
  assert(!titles.has(title));
  titles.add(title);
  const graph = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1],
  )["@graph"];
  assert(
    graph.some(
      (o) =>
        [o["@type"]].flat().includes("Organization") &&
        o.address.postalCode === "380015",
    ),
  );
  for (const [, path] of html.matchAll(/<a [^>]*href="(\/[^"]*)"/g))
    hrefs.add(path.split(/[?#]/)[0]);
}
for (const href of hrefs)
  assert(
    urls.some((u) => u.pathname === href) ||
      (/\.(webp|pdf)$/.test(href) &&
        (await fetch(host + href, { method: "HEAD" })).ok),
    href,
  );
for (const url of urls) assert(hrefs.has(url.pathname), url.pathname);
console.log("Crawl OK", urls.length, "pages");
assert.equal((await fetch(host + "/missing")).status, 404);
assert.equal((await fetch(host + "/blog", { redirect: "manual" })).status, 308);
for (const engine of [chromium, firefox, webkit]) {
  const b = await engine.launch(
    engine === chromium ? { args: ["--enable-unsafe-swiftshader"] } : {},
  );
  try {
    const context = await b.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    const p = await context.newPage(),
      errors = [];
    p.setDefaultTimeout(20000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(host);
    await p.getByRole("button", { name: "Reject All" }).click();
    await p.locator('[data-state="still"]').waitFor();
    assert.equal(await p.locator(".tour.moving").count(), 0);
    await p.getByLabel("Open menu").click();
    await p.locator("header dialog").getByText("Projects").click();
    await p.getByRole("button", { name: "Commercial" }).click();
    assert.equal(await p.locator(".grid a").count(), 1);
    await p.locator(".grid a").click();
    await p.locator("main").getByText("Request a consultation").click();
    await p.waitForFunction(
      () => document.querySelector("[name=topic]")?.value === "Earth Gallery",
    );
    await p.goto(host + "/gallery");
    await p.locator(".grid button").first().click();
    await p.keyboard.press("ArrowRight");
    await p
      .locator(".lightbox a")
      .filter({ hasText: "Arc Residence" })
      .waitFor();
    await p.keyboard.press("Escape");
    if (engine === chromium) {
      for (const path of [
        "/",
        "/projects",
        "/contact",
        "/faq",
        "/services/architecture",
        "/services",
        "/services/lighting-design",
        "/projects/canopy-house",
        "/projects/saffron-fold",
        "/process",
        "/gallery",
        "/insights",
        "/about",
        "/ahmedabad",
        "/privacy",
        "/cookies",
        "/terms",
        "/planning",
        "/planning/budget",
        "/planning/style",
        "/planning/timeline",
        "/planning/materials",
        "/planning/brief",
        "/planning/glossary",
        "/ahmedabad/thaltej",
        "/insights/architect-fees",
      ]) {
        await p.goto(host + path);
        await p.evaluate(() => document.fonts.ready);
        const axe = await new AxeBuilder({ page: p })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();

        console.log(
          path,
          axe.violations.map((v) => [
            v.id,
            v.nodes[0].target,
            v.nodes[0].failureSummary,
          ]),
        );
        assert.equal(axe.violations.length, 0, path);
      }
      await p.setViewportSize({ width: 360, height: 780 });
      for (const u of urls) {
        await p.goto(host + u.pathname);
        await p.evaluate(() => document.fonts.ready);
        if (
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        )
          throw Error("overflow " + u.pathname);
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), "flows passed");
  } finally {
    await b.close();
  }
}
