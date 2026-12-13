import type { Study } from "./collection";
import studio from "./studio.json";

export const earlier: Study[] = [
  {
    ...studio.projects[1],
    style: "Soft modernism",
    setting: "Arc Residence · Interior study",
    form: "arc",
    angle: 0.41,
    palette: ["#eddac4", "#fff8eb", "#ae7956", "#b38163"],
    landscape: "A planted loggia overlooks the dining terrace.",
    amenities: studio.projects[1].rooms,
    views: [],
    levels: [
      {
        entrance: 1,
        rooms: [
          ["Stair hall", "stair", 0, 0, 3, 7, "FL"],
          ["Linen lounge", "sofa", 3, 0, 7, 7, "FB"],
          ["Dining alcove", "table", 10, 0, 7, 7, "FR"],
          ["Garden edge", "garden", 10, 7, 7, 5, ""],
        ],
        links: [
          [0, 1],
          [1, 2, 3],
          [2, 3, 3],
        ],
      },
      {
        rooms: [
          ["Landing", "stair", 0, 0, 3, 7, "FL"],
          ["Reading gallery", "books", 3, 0, 7, 7, "F"],
          ["Private suite", "bed", 10, 0, 7, 7, "FR"],
        ],
        links: [
          [0, 1],
          [1, 2],
        ],
      },
    ],
  },
  {
    ...studio.projects[2],
    style: "Brick courtyard gallery",
    setting: "Earth Gallery · Exhibition study",
    form: "earth",
    angle: -0.39,
    palette: ["#a85939", "#f1d5a6", "#83432c", "#bf8a61"],
    landscape: "A solitary tree anchors a clay court.",
    amenities: studio.projects[2].rooms,
    views: [],
    levels: [
      {
        entrance: 0,
        rooms: [
          ["Reception", "hall", 0, 6, 5, 5, "FL"],
          ["Exhibition", "art", 0, 0, 9, 6, "LB"],
          ["Print collection", "prints", 9, 0, 6, 6, "B"],
          ["Art store", "books", 12, 6, 5, 6, "R"],
          ["Tree court", "tree", 5, 6, 7, 6, ""],
        ],
        links: [
          [0, 1, 3],
          [1, 2, 3],
          [2, 4, 2],
          [3, 4, 1.8],
          [4, 0, 2],
          [4, 1, 2],
        ],
      },
    ],
  },
  {
    ...studio.projects[3],
    style: "Tropical water garden",
    setting: "Still Garden · Landscape study",
    form: "pavilion",
    angle: 0.29,
    palette: ["#75563a", "#ece0bc", "#855638", "#3d5a48"],
    landscape: "Stone and teak trace the waterline.",
    amenities: studio.projects[3].rooms,
    views: [],
    levels: [
      {
        entrance: 0,
        rooms: [
          ["Arrival path", "path", 0, 6, 4, 8, ""],
          ["Water garden", "pool", 4, 6, 11, 8, ""],
          ["Timber pavilion", "sofa", 0, 0, 8, 6, "FLBR"],
          ["Tea pavilion", "table", 8, 0, 7, 6, "FRB"],
        ],
        links: [
          [0, 2, 3],
          [1, 2, 3],
          [2, 3, 4],
          [1, 3, 4],
        ],
      },
    ],
  },
];
