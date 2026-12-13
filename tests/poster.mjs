import { chromium } from "playwright";
import sharp from "sharp";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1600, height: 960 } });
  await p.goto(process.env.TEST_SITE || "http://localhost:3100");
  await p.locator("[data-state=ready]").waitFor();
  await p.waitForTimeout(1000);
  await p.screenshot({ path: "reports/desktop.jpg" });
  await p.addStyleTag({
    content:
      "body > header, .tourLoader, .walkthrough>*:not(canvas), .walkthrough:before, .walkthrough:after {display:none!important} .walkthrough canvas {opacity:1!important;transition:none!important}",
  });
  await p.locator("header").waitFor({ state: "hidden" });
  await sharp(await p.screenshot())
    .webp({ quality: 90 })
    .toFile("public/tour/canopy.webp");
} finally {
  await browser.close();
}
