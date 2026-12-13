import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("reports", { recursive: true });
const host = process.env.TEST_SITE || "http://localhost:3100";
const b = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const p = await b.newPage({
      viewport: { width, height: 960 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const fit = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        p.url(),
      );
    const visit = async (path) => {
      assert.equal((await p.goto(host + path)).status(), 200);
      await p.evaluate(() => document.fonts.ready);
      await fit();
    };
    const capture = async (name, selector) => {
      await p
        .locator(selector)
        .evaluate((el) =>
          el.scrollIntoView({ block: "start", behavior: "instant" }),
        );
      await p.screenshot({ path: "reports/" + name + width + ".jpg" });
    };
    await visit("/services");
    await p.getByRole("button", { name: "Reject All" }).click();
    const filters = p.locator(".serviceIndex .filters button");
    for (const [i, total] of [15, 7, 6, 6, 5, 4].entries()) {
      await filters.nth(i).click();
      await p.waitForFunction(
        (n) => document.querySelectorAll(".serviceLinks a").length === n,
        total,
      );
      await fit();
      if (i === 2) {
        await p.locator(".servicePreview img").evaluate((i) => i.decode());
        await capture("services", ".serviceIndex");
      }
    }
    for (const slug of [
      "renovation-design",
      "lighting-design",
      "bespoke-joinery",
      "terrace-design",
    ]) {
      await visit("/services/" + slug);
      assert.equal(await p.locator(".scopeGrid aside li").count(), 3);
      const topic = await p.locator(".scopeGrid h2").innerText();
      await p.locator(".scopeGrid .pill").click();
      await p.waitForFunction(
        (expected) =>
          document.querySelector("select[name=topic]")?.value === expected,
        topic,
      );
      await fit();
    }
    await visit("/");
    for (const [i, slug] of [
      "lighting-design",
      "bespoke-joinery",
      "interior-design",
      "terrace-design",
    ].entries()) {
      await p.locator(".roomSteps button").nth(i).click();
      await p.locator('.roomStory a[href="/services/' + slug + '"]').waitFor();
      await p.locator(".roomImage img").evaluate((i) => i.decode());
      await fit();
      if (i === 1) await capture("rooms", ".roomJournal");
    }
    await p.getByRole("button", { name: "Next room", exact: true }).click();
    await p
      .locator(".roomSteps button:first-child[aria-pressed=true]")
      .waitFor();
    assert.deepEqual(errors, []);
    console.log(
      width,
      "service filters, contact links and room gallery passed",
    );
    await p.close();
  }
} finally {
  await b.close();
}
