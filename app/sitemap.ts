import {
  entries,
  base,
  articles,
  articleCover,
  data,
  img,
  services,
  studioPreview,
} from "../lib";
import { serviceImage } from "../content/expertise";
import { places } from "../content/places";

export default function sitemap() {
  const images = new Map<string, string>();
  images.set("", studioPreview);
  for (const a of articles) images.set("insights/" + a.slug, articleCover(a));
  for (const p of places) images.set("ahmedabad/" + p.slug, img(p.image));
  for (const s of services) images.set("services/" + s[0], serviceImage(s).src);
  data.projects.forEach((p, index) =>
    images.set("projects/" + p.slug, img(index)),
  );
  return Object.keys(entries).map((id) => {
    const image = images.get(id);
    return { url: base + "/" + id, images: image ? [base + image] : undefined };
  });
}
