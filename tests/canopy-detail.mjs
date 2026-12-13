import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({ viewport: { width: 800, height: 510 } });
  p.setDefaultTimeout(60000);
  await p.goto(
    (process.env.TEST_SITE || "http://localhost:3100") +
      "/projects/canopy-house",
  );
  await p.locator('[data-state="ready"]').waitFor();
  await p.getByRole("button", { name: "Reject All" }).click();
  assert.equal(await p.locator("h1").count(), 1);
  await p.evaluate(() =>
    scrollTo({
      top: (document.querySelector(".tour").offsetHeight - innerHeight) * 0.42,
      behavior: "instant",
    }),
  );
  await p.waitForFunction(
    () =>
      document.querySelector(".chapter strong")?.textContent ===
      "Guest bedroom",
  );
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await p.waitForFunction(
    () => document.querySelector(".chapter strong")?.textContent === "Exterior",
  );
  await p.locator(".tourBar a").click();
  await p.waitForFunction(
    () =>
      document.querySelector("#plans").getBoundingClientRect().top <
      innerHeight,
  );
  console.log("Canopy detail passes");
} finally {
  await b.close();
}
