import studio from "./content/studio.json";
import { collection } from "./content/collection";
export const data = {
  ...studio,
  displayPhone: studio.phone.replace(/^(\+91)(\d{5})(\d{5})$/, "$1 $2 $3"),
  building: "Titanium Heights, Makarba, Ahmedabad, Gujarat 380015",
  buildingPin: { latitude: 23.0006106, longitude: 72.5024577 },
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
