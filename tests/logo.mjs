import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 600 } });
  await p.route("**/*.js*", (r) => r.abort());
  await p.goto("http://localhost:3100/");
  for (const img of [".logo", ".loaderMark img"]) {
    const logo = p.locator(img);
    assert.equal(await logo.getAttribute("src"), "/logo.svg");
    await logo.evaluate((i) => i.decode());
    assert.equal(
      await logo.evaluate((i) => getComputedStyle(i).filter),
      img === ".logo" ? "brightness(0) invert(1)" : "none",
    );
  }
  await p.waitForTimeout(1800);
  await p.screenshot({ path: "reports/original-loader.png" });
  for (const width of [1280, 390, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 780 },
      reducedMotion: "reduce",
    });
    await page.goto("http://localhost:3100/");
    await page.locator('[data-state="still"]').waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page
      .locator("header")
      .screenshot({ path: "reports/header-" + width + ".png" });
    await page.close();
  }
  console.log("Logo checks passed");
} finally {
  await browser.close();
}
