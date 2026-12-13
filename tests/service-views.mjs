import { chromium } from "playwright";
import { build } from "esbuild";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import sharp from "sharp";
const { outputFiles } = await build({
  stdin: {
    contents: `import {build} from "./components/house"
window.start=async ()=>{
 const model=await build(document.querySelector("canvas"),1440)
 window.draw=t=>model.draw(t/68.8,1440,960,1)
}`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
});
mkdirSync("public/services", { recursive: true });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  await page.route("**/*", (r) => {
    const path = new URL(r.request().url()).pathname;
    if (/^\/tour\/[\w-]+\.webp$/.test(path))
      return r.fulfill({ path: resolve("public" + path) });
    return r.fulfill({
      contentType: "text/html",
      body: "<style>*{margin:0}</style><canvas></canvas>",
    });
  });
  await page.goto("http://localhost/");
  await page.addScriptTag({ content: outputFiles[0].text });
  await page.evaluate(() => window.start());
  for (const [name, t] of [
    ["lighting", 6.8],
    ["joinery", 13.26],
    ["terrace", 54.17],
    ["kitchen", 10.88],
  ]) {
    await page.evaluate((t) => window.draw(t), t);
    await sharp(await page.screenshot())
      .webp({ quality: 89 })
      .toFile("public/services/" + name + ".webp");
    console.log(name);
  }
} finally {
  await browser.close();
}
