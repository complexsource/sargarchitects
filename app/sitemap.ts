import { entries, base } from "../lib";
export default function sitemap() {
  return Object.keys(entries).map((id) => ({ url: base + "/" + id }));
}
