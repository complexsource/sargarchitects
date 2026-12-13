import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 960 }, reducedMotion: "reduce" });
    await page.goto((process.env.TEST_SITE || "http://localhost:3100") + "/projects/canopy-house#plans");
    const plans = page.locator("#plans");
    const buttons = plans.locator("button");
    assert.equal(await buttons.count(), 3);
    for (const i of [1, 0, 2]) {
      await buttons.nth(i).click();
      const sheet = plans.locator("article:visible");
      await sheet.locator("img").scrollIntoViewIfNeeded();
      await sheet.locator("img").evaluate(img => img.decode());
      assert.equal(await sheet.locator("h3").first().innerText(), await buttons.nth(i).textContent());
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (i === 1) await page.screenshot({ path: "reports/plans"+width+".jpg" });
    }
    assert((await page.request.get(await plans.locator("a[download]").evaluate(a => a.href))).ok());
    console.log("Drawings verified", width);
    await page.close();
  }
} finally {
  await browser.close();
}
