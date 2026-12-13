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
