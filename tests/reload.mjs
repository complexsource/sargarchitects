import { chromium } from "playwright";
import assert from "node:assert/strict";
const host = process.env.TEST_SITE || "http://localhost:3100";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  p.setDefaultTimeout(45000);
  await p.goto(host, { waitUntil: "domcontentloaded" });
  const loader = p.locator(".tourLoader");
  await loader.waitFor();
  await p.mouse.wheel(0, 610);
  await p.waitForTimeout(750);
  assert.equal(await p.evaluate(() => scrollY), 0);
  await p.screenshot({ path: "reports/loader.jpg" });
  await p.locator('[data-state="ready"]').waitFor();
  await loader.waitFor({ state: "hidden" });
  await p.mouse.wheel(0, 610);
  await p.waitForFunction(() => scrollY > 0);
  console.log("Live tour scroll passed");
  await p.context().route("**/tour/sky.webp", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 8000));
    await route.continue().catch(() => {});
  });
  await p.reload({ waitUntil: "domcontentloaded" });
  await loader.waitFor();
  await loader.getByRole("button").click({ timeout: 10000 });
  await p.locator('[data-state="failed"]').waitFor();
  await loader.waitFor({ state: "hidden" });
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await p.setViewportSize({ width: 640, height: 320 });
  await p.getByLabel("Open menu").click();
  const menu = p.locator("header dialog");
  await menu.hover();
  await p.mouse.wheel(0, 700);
  await p.waitForFunction(
    () => document.querySelector("header dialog").scrollTop > 0,
  );
  await p.mouse.wheel(0, 800);
  await p.waitForTimeout(400);
  assert.equal(await p.evaluate(() => scrollY), 0);
  await p.keyboard.press("Escape");
  await p.mouse.wheel(0, 510);
  await p.waitForFunction(() => scrollY > 0);
  console.log("Reload, fallback and menu scroll passed");
  const plain = await b.newPage({ javaScriptEnabled: false });
  await plain.goto(host);
  assert(!(await plain.locator(".tourLoader").isVisible()));
  console.log("No JS fallback passed");
} finally {
  await b.close();
}
