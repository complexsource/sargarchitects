import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
const host = process.env.TEST_SITE || "http://localhost:3100";
await mkdir("reports", { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1366, 375]) {
    const p = await browser.newPage({
      viewport: { width, height: 920 },
      reducedMotion: "reduce",
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.method() === "POST" || r.url().includes("BriefTest"))
        errors.push(r.method());
    });
    const go = async (slug) => {
      await p.goto(host + "/planning" + (slug ? "/" + slug : ""));
      await p.evaluate(() => document.fonts.ready);
    };
    const shot = async (name) =>
      p.screenshot({ path: "reports/" + name + width + ".jpg" });
    await go("");
    await p.getByRole("button", { name: "Reject All" }).click();
    assert.equal(await p.locator(".shelf a").count(), 6);
    await p
      .locator(".shelf img")
      .first()
      .evaluate((i) => i.decode());
    await shot("shelf");
    await go("budget");
    for (const [i, n] of [1000, 2000, 30000, 20000, 5000, 10].entries())
      await p.locator(".toolPanel input").nth(i).fill(String(n));
    assert.match(await p.locator(".result h2").innerText(), /22,60,000/);
    await p.locator(".toolPanel").evaluate((e) => e.scrollIntoView());
    await shot("budget");
    await p.locator(".toolPanel input").last().fill("-1");
    assert.match(await p.locator(".result h2").innerText(), /Enter/);
    await go("brief");
    await p.locator("textarea").first().fill("BriefTest");
    await p.getByRole("button", { name: "Kitchen", exact: true }).click();
    const download = p.waitForEvent("download");
    await p.locator(".toolPanel .pill").click();
    assert.match(
      await readFile(await (await download).path(), "utf8"),
      /BriefTest[\s\S]*Kitchen[\s\S]*checklist/,
    );
    await go("timeline");
    await p.locator("input[type=date]").fill("2026-12-01");
    for (const box of await p.locator(".phase input").all())
      await box.fill("1");
    assert.match(
      await p.locator(".toolPanel [role=status]").innerText(),
      /7 weeks.*19 Jan 2027/,
    );
    await go("style");
    for (const name of [
      "A sheltered courtyard",
      "Warm timber",
      "Patterned light",
    ])
      await p.getByRole("button", { name }).click();
    assert.match(await p.locator(".toolPanel h2").innerText(), /Saffron Fold/);
    await go("materials");
    await p.locator(".toolPanel select").first().selectOption("3");
    assert.match(
      await p.locator(".materialText").first().innerText(),
      /trowel/,
    );
    await go("glossary");
    await p.locator("input[type=search]").fill("clerestory");
    assert.equal(await p.locator("details").count(), 1);
    await p.goto(host + "/ahmedabad");
    assert.equal(await p.locator(".districts .duet a").count(), 9);
    await p.locator(".districts .duet a").first().click();
    await p.locator(".district summary").click();
    await p.locator(".district img").evaluate((i) => i.decode());
    await shot("district");
    assert.deepEqual(errors, []);
    console.log(width, "All planning tools and local guide passed");
    await p.close();
  }
} finally {
  await browser.close();
}
