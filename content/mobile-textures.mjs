import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
const dir = "public/tour";
await mkdir(dir + "/mobile", { recursive: true });
for (const name of await readdir(dir)) {
  if (
    !name.endsWith(".webp") ||
    ["canopy.webp", "exterior.webp"].includes(name)
  )
    continue;
  await sharp(dir + "/" + name)
    .resize({
      width: name === "sky.webp" ? 1536 : 512,
      withoutEnlargement: true,
    })
    .webp({ quality: 78, effort: 5 })
    .toFile(dir + "/mobile/" + name);
}
