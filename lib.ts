import { services, data, img } from "./catalog";
export { services, data, img };
import { places, toolsIndex } from "./content/places";
import articles from "./content/insights.json";
import pages from "./content/pages.json";
export { articles };
export const base = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.sargarchitects.design"
).replace(/\/$/, "");
export const studioPreview = "/canopy-ahmedabad.jpg";
export const entries: Record<string, string[]> = {
  "": [
    "Architects & Interior Designers in Ahmedabad",
    "Sarg Architect & Design plans homes, offices and interiors across Ahmedabad. Explore 3D walkthroughs or book a visit to our Prahlad Nagar studio.",
  ],
  ...pages,
};
entries.planning = [
  "Project planning tools",
  "Plan your rooms, estimate costs from a quote and build a project brief. Your inputs stay in your browser and you can download a checklist to take to the studio.",
];
for (const [k, n, copy] of toolsIndex) entries["planning/" + k] = [n, copy];
for (const p of places)
  entries["ahmedabad/" + p.slug] = [p.name + " design guide", p.lead];
services.forEach(
  ([slug, name, desc]) => (entries["services/" + slug] = [name, desc]),
);
articles.forEach((a) => (entries["insights/" + a.slug] = [a.title, a.intro]));
data.projects.forEach(
  (p) => (entries["projects/" + p.slug] = [p.name, p.idea]),
);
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
  "kitchen-island": "/services/kitchen.webp",
  "home-office": "/services/joinery.webp",
  "balcony-depth": "/services/terrace.webp",
  "window-breeze": "/studies/still-garden.webp",
  "meeting-room": "/studies/earth-gallery.webp",
  "west-facing": "/services/lighting.webp",
  "multigenerational-home": "/services/kitchen.webp",
  "narrow-plan": "/studies/arc-residence.webp",
  "lighting-after-dark": "/services/lighting.webp",
  "library-joinery": "/services/joinery.webp",
  "terrace-in-monsoon": "/services/terrace.webp",
  "brief-an-architect": "/studies/arc-residence.webp",
  "budget-review": "/studies/still-garden.webp",
};
export function articleCover(a: (typeof articles)[number]) {
  return covers[a.slug] ?? img(a.project);
}
