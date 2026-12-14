import studio from "./content/studio.json";
import { collection } from "./content/collection";
export const data = {
  ...studio,
  map:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(studio.address),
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
export const img = (i: number) => "/" + data.projects[i].slug + ".webp";
