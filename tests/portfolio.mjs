import { chromium } from "playwright";
import assert from "node:assert/strict";
const host = process.env.TEST_SITE || "http://localhost:3100";
const errors = [];
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({
    viewport: { width: 1250, height: 800 },
    reducedMotion: "reduce",
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(host + "/projects");
  await p.getByRole("button", { name: "Reject All" }).click();
  const paths = await p
    .locator(".projectIndex .grid a:has(.tourTag)")
    .evaluateAll((items) => items.map((i) => i.pathname));
  assert.equal(paths.length, 10);
  paths.splice(paths.indexOf("/projects/canopy-house"), 1);
  await p.screenshot({ path: "reports/project-index.jpg" });
  for (const [idx, path] of paths.entries()) {
    await p.goto(host + path);
    await p.locator('[data-tour="still"]').waitFor();
    const floor = p.locator(".studyPlate:visible");
    const levels = await p.locator(".studyPlate").count();
    for (let f = 0; f < levels; f++) {
      if (f)
        await p.getByRole("button", { name: "Upper", exact: true }).click();
      await floor.locator("button").first().click();
      assert.equal(await floor.locator('[aria-pressed="true"]').count(), 1);
      await floor.screenshot({ path: "reports/drawing" + idx + f + ".jpg" });
    }
    await p.setViewportSize({ width: 360, height: 800 });
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path,
    );
    await p.setViewportSize({ width: 1250, height: 800 });
    console.log(path, levels, "plans");
  }
  await p.close();
  if (!process.argv.includes("--plans"))
    for (const [idx, path] of paths.entries()) {
      if (process.env.CASES && !process.env.CASES.includes(String(idx)))
        continue;
      const page = await b.newPage({
        viewport:
          idx % 2 ? { width: 390, height: 844 } : { width: 990, height: 620 },
      });
      page.setDefaultTimeout(65000);
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(host + path);
      await page.locator('[data-tour="ready"]').waitFor();
      await page.getByRole("button", { name: "Reject All" }).click();
      await page.waitForTimeout(800);
      await page.screenshot({ path: "reports/arrival" + idx + ".jpg" });

      await page.getByLabel("Next view").click();
      await page.locator('canvas[data-scene="1"][data-at-stop=true]').waitFor();
      await page.waitForTimeout(1200);
      await page.screenshot({ path: "reports/inside" + idx + ".jpg" });
      await page.mouse.move(210, 285);
      await page.mouse.down();
      await page.mouse.move(260, 275);
      await page.mouse.up();
      const last = (await page.locator(".studyControls option").count()) - 1;
      await page.getByLabel("Choose tour view").selectOption(String(last));
      await page
        .locator('canvas[data-scene="' + last + '"][data-at-stop=true]')
        .waitFor();
      await page.mouse.wheel(0, 1400);
      await page.waitForFunction(
        () =>
          document.querySelector(".studyTrack + .wrap").getBoundingClientRect()
            .top < innerHeight,
      );
      await page.locator(".studyPlans").scrollIntoViewIfNeeded();
      const item = page.locator(".studyPlate:visible button").nth(1);
      const expected = await item.evaluate((el) =>
        Array.from(el.childNodes)
          .find((n) => n.nodeType === 3)
          ?.textContent?.trim(),
      );
      await item.click();
      await page.locator(".roomChoice a").click();
      await page.waitForFunction(
        (name) =>
          location.hash.startsWith("#room-") &&
          document.querySelector(".studyTitle h2")?.textContent === name,
        expected,
      );
      await page.close();
      console.log(path, "3D passed");
    }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
