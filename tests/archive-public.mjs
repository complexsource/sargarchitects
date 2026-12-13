import { chromium } from "playwright";
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
const origin = "https://www.sargarchitects.design";
const dir = "reports/pre-migration-" + Date.now();
await fs.mkdir(dir, { recursive: true });
const b = await chromium.launch();
try {
  const p = await b.newPage();
  const captured = new Map();
  p.on("response", (res) => {
    const url = new URL(res.url());
    if (
      url.origin !== origin ||
      res.status() !== 200 ||
      captured.has(url.pathname) ||
      !["document", "image", "font", "stylesheet", "script"].includes(
        res.request().resourceType(),
      )
    )
      return;
    const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    if (!path.resolve(dir, name).startsWith(path.resolve(dir) + path.sep))
      return;
    captured.set(
      url.pathname,
      (async () => {
        const body = await res.body();
        await fs.mkdir(path.dirname(path.join(dir, name)), { recursive: true });
        await fs.writeFile(path.join(dir, name), body);
        return {
          name,
          bytes: body.length,
          sha256: createHash("sha256").update(body).digest("hex"),
        };
      })(),
    );
  });
  await p.goto(origin, { waitUntil: "networkidle" });
  const links = await p
    .locator("a[href]")
    .evaluateAll((items) => Array.from(new Set(items.map((i) => i.href))));
  const next = p.locator("button.slick-next");
  const count = await p.locator(".slick-slide:not(.slick-cloned)").count();
  for (let i = 0; i < count && i < 60; i++) {
    await next.evaluate((el) => el.click());
    await p.waitForTimeout(650);
  }
  await p.waitForLoadState("networkidle");
  const files = await Promise.all(captured.values());
  await fs.writeFile(
    dir + "/inventory.json",
    JSON.stringify({ origin, links, count, files }, null, 2),
  );
  console.log(
    dir,
    links,
    count,
    files.length,
    files.reduce((n, x) => n + x.bytes, 0),
  );
} finally {
  await b.close();
}
