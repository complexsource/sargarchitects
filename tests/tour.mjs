import { chromium } from "playwright";
import sharp from "sharp";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("reports", { recursive: true });
const host = process.env.TEST_SITE || "http://localhost:3100";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const p = await b.newPage({ viewport: { width: 960, height: 600 } });
  p.on("pageerror", (e) => console.log(e));
  p.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log(m.text().slice(0, 400));
  });
  await p.goto(host);
  async function verifyPins() {
    await p.waitForFunction(
      () =>
        document.querySelector(".walkthrough canvas").dataset.rendered !==
        "false",
    );
    const bounds = await p
      .locator(".detailPin span")
      .evaluateAll((nodes) =>
        nodes.map((n) => n.getBoundingClientRect().toJSON()),
      );
    const viewport = p.viewportSize();
    assert(bounds.length <= (viewport.width < 700 ? 1 : 2));
    for (const box of bounds)
      assert(
        box.left >= 0 &&
          box.top >= 0 &&
          box.right <= viewport.width &&
          box.bottom <= viewport.height,
        JSON.stringify(box),
      );
    if (bounds.length === 2) {
      const [a, b] = bounds;
      assert(
        a.right <= b.left ||
          b.right <= a.left ||
          a.bottom <= b.top ||
          b.bottom <= a.top,
      );
    }
  }
  await p.locator("[data-state=ready]").waitFor({ timeout: 60000 });
  await p.waitForTimeout(900);
  const shots = [];
  async function seek(t) {
    await p.evaluate((t) => {
      const el = document.querySelector(".tour");
      window.scrollTo({
        top: (el.offsetHeight - innerHeight) * t,
        behavior: "instant",
      });
    }, t);
    await p.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(1))),
        ),
    );
  }
  const list = [
    0, 2.85, 4.55, 6.66, 7.6, 9.63, 11, 13.26, 18, 24.8, 28.85, 34.81, 38.8,
    42.68, 44.95, 47.72, 54.17, 56.34, 58.98, 62.14, 64.1, 66, 67, 68.8,
  ].map((v) => v / 68.8);
  for (const [i, t] of list.entries()) {
    await seek(t);
    await p.waitForFunction(
      () =>
        document.querySelector(".walkthrough canvas").dataset.rendered !==
        "false",
    );
    // Allow software WebGL to composite the transferred canvas.
    await p.waitForTimeout(550);
    await verifyPins();
    console.log(i, await p.locator(".detailPin").allTextContents());
    const shot = await p.screenshot({
      type: "jpeg",
      quality: 89,
      path: "reports/room" + i + ".jpg",
    });
    shots.push({
      input: await sharp(shot).resize(320).toBuffer(),
      left: (i % 4) * 320,
      top: Math.floor(i / 4) * 200,
    });
  }
  await sharp({
    create: { width: 1280, height: 1200, channels: 3, background: "#000" },
  })
    .composite(shots)
    .jpeg()
    .toFile("reports/contactsheet.jpg");
  assert.equal(await p.locator(".chapter strong").innerText(), "Pool terrace");
  await p.mouse.wheel(0, 510);
  await p.waitForTimeout(400);
  assert(
    await p
      .locator("#studio")
      .evaluate((e) => e.getBoundingClientRect().top < innerHeight),
  );
  await seek(4.55 / 68.8);
  await verifyPins();
  await p.getByText("Hide labels").click();
  assert.equal(await p.locator(".detailPin").count(), 0);
  await p.getByText("Show labels").click();
  assert((await p.locator(".detailPin").count()) > 0);
  assert.equal(await p.locator(".chapter strong").innerText(), "Entrance");
  await p.setViewportSize({ width: 390, height: 844 });
  await seek(0);
  await p.waitForTimeout(1400);
  await p.screenshot({ path: "reports/mobile.jpg" });
  for (const frame of [
    4.55, 7.6, 9.63, 11, 13.26, 24.8, 28.85, 34.81, 42.68, 47.72, 54.17, 56.34,
    58.98, 62.14, 64.1, 68,
  ]) {
    await seek(frame / 68.8);
    await verifyPins();
    console.log(
      "mobile",
      frame,
      await p.locator(".detailPin").allTextContents(),
    );
  }
  await seek(44.95 / 68.8);
  await p.waitForTimeout(1600);
  await verifyPins();
  await p.screenshot({ path: "reports/mobile-bedroom.jpg" });
  assert.equal(await p.locator(".chapter strong").innerText(), "Main bedroom");
  await seek(18 / 68.8);
  await verifyPins();
  await p.waitForTimeout(500);
  assert.equal(await p.locator(".chapter strong").innerText(), "Staircase");
  await p.locator(".tourBar a").click();
  await p.locator("#studio").evaluate((el) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Skip link did not reach studio")), 12000);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      clearTimeout(timer);
      observer.disconnect();
      resolve(true);
    });
    observer.observe(el);
  }));
  assert(
    await p
      .locator("#studio")
      .evaluate((e) => e.getBoundingClientRect().top < innerHeight),
  );
  console.log("Tour passed");
} finally {
  await b.close();
}
