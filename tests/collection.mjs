import { chromium } from "playwright";
import sharp from "sharp";
import { build } from "esbuild";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
mkdirSync("reports", { recursive: true });
mkdirSync("public/studies", { recursive: true });
const bundle = await build({
  stdin: {
    contents: `import {collection} from "./content/collection"
import {earlier} from "./content/earlier"
import {createStudy} from "./components/collectionScene"
import {scenes} from "./components/spaces"
window.start=async i=>{
 const p=[...collection,...earlier][i]
 const model=await createStudy(document.querySelector('canvas'),p,new AbortController().signal)
 window.draw=model.draw
 return [p.slug,scenes(p),p.views]
}`,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
});
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  for (let index = 0; index < 9; index++) {
    if (process.argv[2] && !process.argv[2].includes(String(index))) continue;
    const page = await b.newPage({ viewport: { width: 1580, height: 980 } });
    page.on("pageerror", console.error);
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 120));
    });
    await page.route("**/*", (r) => {
      const path = new URL(r.request().url()).pathname;
      if (/^\/tour\/[\w-]+\.webp$/.test(path))
        return r.fulfill({ path: resolve("public" + path) });
      return r.fulfill({
        contentType: "text/html",
        body: "<style>*{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas>",
      });
    });
    await page.goto("http://localhost/");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const [slug, shots, views] = await page.evaluate(
      (i) => window.start(i),
      index,
    );
    {
      const j = 0;
      await page.evaluate((t) => window.draw(t), shots[j].time);
      await sharp(await page.screenshot())
        .webp({ quality: 91 })
        .toFile((index < 6 ? "public/" : "public/studies/") + slug + ".webp");
    }
    console.log(slug);
    await page.setViewportSize({ width: 1120, height: 760 });
    for (const j of views) {
      await page.evaluate((t) => window.draw(t), shots[j].time);
      await sharp(await page.screenshot())
        .webp({ quality: 87 })
        .toFile("public/studies/" + slug + "-" + j + ".webp");
      console.log(j, shots[j].name);
    }
    await page.close();
  }
} finally {
  await b.close();
}
