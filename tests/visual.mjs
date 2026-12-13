import sharp from "sharp";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch();
mkdirSync("tests/baseline", { recursive: true });
try {
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    await p.goto((process.env.TEST_SITE || "http://localhost:3100") + "/");
    await p.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.querySelectorAll("header img,.hero img")].map((i) =>
          i.decode(),
        ),
      );
    });
    const shot = await p.screenshot(),
      file = "tests/baseline/" + width + ".png";
    if (process.argv.includes("--update")) writeFileSync(file, shot);
    assert(existsSync(file));
    const raw = (x) => sharp(x).resize(320).removeAlpha().raw().toBuffer();
    const a = await raw(shot),
      ref = await raw(file);
    const diff =
      a.reduce((sum, x, i) => sum + Math.abs(x - ref[i]), 0) / a.length;
    console.log(width, "mean channel delta", diff);
    assert(diff < 3);
  }
} finally {
  await b.close();
}
