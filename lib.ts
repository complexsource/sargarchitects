import studio from "./content/studio.json";
import { collection } from "./content/collection";
export const data = {
  ...studio,
  projects: [
    ...studio.projects,
    ...collection.map(
      ({ name, slug, idea, detail, category, materials, alt, amenities }) => ({
        name,
        slug,
        idea,
        detail,
        category,
        materials,
        alt,
        service: "architecture",
        rooms: amenities,
      }),
    ),
  ],
};
import articles from "./content/insights.json";
import pages from "./content/pages.json";
export { articles };
export const base =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.sargarchitects.design";
export const entries: Record<string, string[]> = {
  "": ["Architecture & Interior Design in Ahmedabad", data.intro],
  ...pages,
};
export const services = data.services as [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  number,
][];
services.forEach(
  ([slug, name, desc]) => (entries["services/" + slug] = [name, desc]),
);
articles.forEach((a) => (entries["insights/" + a.slug] = [a.title, a.intro]));
data.projects.forEach(
  (p) => (entries["projects/" + p.slug] = [p.name, p.idea]),
);
export const img = (i: number) => "/" + data.projects[i].slug + ".webp";
export const pair = (key: string) =>
  key.startsWith("services/")
    ? [
        services
          .find((a) => a[0] === key.split("/")[1])!
          .slice(5, 7) as string[],
      ]
    : key === "faq"
      ? data.faq
      : [];

const covers: Record<string, string> = {
  "lighting-after-dark": "/services/lighting.webp",
  "library-joinery": "/services/joinery.webp",
  "terrace-in-monsoon": "/services/terrace.webp",
  "brief-an-architect": "/studies/arc-residence.webp",
  "budget-review": "/studies/still-garden.webp",
};
export function articleCover(a: (typeof articles)[number]) {
  return covers[a.slug] ?? img(a.project);
}
