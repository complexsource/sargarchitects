import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("reports", { recursive: true });
const host = process.env.TEST_SITE || "http://localhost:3100";
const b = await chromium.launch();
try {
  for (const width of [1366, 375]) {
    const p = await b.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const errors = [],
      outside = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(12000);
    p.on("request", (r) => {
      if (r.url().startsWith("https://")) outside.push(r.url());
    });
    await p.route("https://www.google.com/maps**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Map test" }),
    );
    const go = async (slug) => {
      await p.goto(host + "/" + slug);
      await p.evaluate(() => document.fonts.ready);
    };
    const click = async (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const shot = async (name) =>
      p.screenshot({ path: "reports/" + name + width + ".jpg" });
    const prefs = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("sarg.preferences.v1")));
    await go("contact");
    await p.locator(".privacyNote").waitFor();
    await shot("privacy");
    assert.equal(outside.length, 0);
    await click("Customise Preferences");
    await shot("settings");
    await p.getByLabel("Google Maps", { exact: true }).check();
    await click("Save Preferences");
    assert((await prefs()).maps && !(await prefs()).analytics);
    await p.locator("iframe").waitFor();
    await go("ahmedabad");
    await p.locator("iframe").waitFor();
    await click("Cookie settings");
    await click("Reject All");
    assert.equal(await p.locator("iframe").count(), 0);
    await go("contact");
    await p.locator(".studioMap button").waitFor();
    await click("Allow Google Maps");
    assert.equal((await prefs()).analytics, false);
    await click("Cookie settings");
    await click("Accept All");
    assert((await prefs()).analytics && (await prefs()).maps);
    await click("Cookie settings");
    await click("Reject All");
    assert(!(await prefs()).analytics && !(await prefs()).maps);
    await p.locator('[name="name"]').fill("QA Visitor");
    await p.locator('[name="email"]').fill("qa@example.com");
    await p.locator('[name="meeting"]').selectOption("Video consultation");
    await p.locator("textarea").fill("Looking for a renovation");
    assert.equal(
      await p.locator('a[href^="mailto:"],a[href^="tel:"]').count(),
      0,
    );
    assert.equal(
      await p
        .locator("address")
        .innerText()
        .then((s) => s.replace(/\s+/g, " ").trim()),
      "Corporate Road, Prahlad Nagar, Ahmedabad, Gujarat 380015, India",
    );
    await go("faq");
    await p.locator("input[type=search]").fill("Corporate Road");
    assert.equal(await p.locator(".questions details").count(), 1);
    await p.locator(".questions summary").click();
    await click("Tours & plans");
    await click("Clear search and filters");
    assert.equal(await p.locator(".questions details").count(), 50);
    await go("gallery");
    await p.locator(".roomGallery .duet button").first().click();
    await p.locator(".roomGallery dialog img").waitFor();
    await p.keyboard.press("ArrowRight");
    assert.match(
      await p.locator(".roomGallery dialog img").getAttribute("src"),
      /joinery/,
    );
    await p.keyboard.press("Escape");
    await go("insights");
    await p
      .locator(".journal img")
      .first()
      .evaluate((i) => i.decode());
    await shot("journal");
    await click("Planning");
    assert.equal(await p.locator(".journal a").count(), 4);
    await p.locator(".journal a").first().click();
    await p.locator("article aside a").first().click();
    await go("about");
    await click("Timber & cane");
    await p.locator(".materialLab img").evaluate((i) => i.decode());
    await shot("studio");
    await go("process");
    await p.locator(".sequence a").nth(2).click();
    await p.locator("#step-2 summary").click();
    await p
      .locator('.sequence a[aria-current="step"][href="#step-2"]')
      .waitFor();
    await go("projects");
    await p.locator(".compare select").first().selectOption("1");
    assert.match(
      await p.locator(".compare .line").first().innerText(),
      /Arc Residence/,
    );
    assert.deepEqual(errors, []);
    console.log(width, "editorial and consent checks passed");
    await p.close();
  }
} finally {
  await b.close();
}
