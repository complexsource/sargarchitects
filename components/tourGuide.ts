// Chapter boundaries and highlights use the same keyframe units as the camera.
type Detail = [name: string, x: number, y: number, z: number];
export const guide: {
  name: string;
  from: number;
  stop: number;
  note: string;
  details: Detail[];
}[] = [
  { name: "Exterior", from: 0, stop: 0, note: "", details: [] },
  {
    name: "Garden approach",
    from: 1.6,
    stop: 2.85,
    note: "Stone slabs lead past the reflecting pond.",
    details: [
      ["Floating steps", -3.5, -0.08, 7.69],
      ["Teak screen", -5.67, 2.3, 6.14],
      ["Reflecting pond", 1, -0.27, 8.2],
    ],
  },
  {
    name: "Entrance",
    from: 3.6,
    stop: 4.55,
    note: "The doors slide behind the façade to open a view into the house.",
    details: [
      ["Brass pulls", -3.33, 1.68, 5.72],
      ["Entry console", -4.2, 0.9, -7.3],
      ["Timber portal", -3.5, 3.6, 6],
    ],
  },
  {
    name: "Living room",
    from: 5.75,
    stop: 7.6,
    note: "Low seating keeps the garden in view across the room.",
    details: [
      ["Linen sectional", 3.9, 0.91, 4.1],
      ["Marble table", 2.88, 0.52, 1.84],
      ["Pendant cluster", 3.5, 3.3, 3.2],
      ["Linear fireplace", 7.45, 0.74, -0.3],
    ],
  },
  {
    name: "Dining room",
    from: 8.7,
    stop: 9.63,
    note: "Three pools of light follow the length of the table.",
    details: [
      ["Solid teak table", 2.2, 0.835, -3.25],
      ["Opal pendants", 3, 2.33, -3.28],
      ["Upholstered chairs", 1.85, 0.9, -2.1],
    ],
  },
  {
    name: "Kitchen",
    from: 10.32,
    stop: 11,
    note: "A stone island faces a continuous wall of walnut cabinetry.",
    details: [
      ["Waterfall island", 1.5, 0.9, -5.6],
      ["Brass mixer", 2.6, 1.41, -6.14],
      ["Walnut cabinets", 3.6, 2.6, -6.71],
    ],
  },
  {
    name: "Home library",
    from: 11.72,
    stop: 13.26,
    note: "A leather writing chair sits between the desk and the bookshelves.",
    details: [
      ["Writing desk", -6.17, 0.8, -5.51],
      ["Library wall", -8.24, 2.13, -5.65],
      ["Reading lamp", -6.28, 1.32, -6.31],
      ["Leather chair", -6.92, 0.93, -5.63],
    ],
  },
  {
    name: "Staircase",
    from: 15.17,
    stop: 18,
    note: "Concealed lighting picks out each timber tread.",
    details: [
      ["Walnut handrail", -4.82, 3.21, -1.2],
      ["Lit treads", -6, 2.28, -1.46],
      ["Timber battens", -7.39, 3.65, -2.6],
      ["Glass pendant", -5.57, 5.6, -2.9],
    ],
  },
  {
    name: "Family lounge",
    from: 21.52,
    stop: 24.8,
    note: "A window seat gives the family a quiet place to read beside the landing.",
    details: [
      ["Reading bench", -4.7, 4.97, 5.1],
      ["Book table", -5.21, 4.98, 3.83],
      ["Pendant", -5.28, 6.29, 3.86],
    ],
  },
  {
    name: "Guest bedroom",
    from: 26.48,
    stop: 28.85,
    note: "A screened balcony brings daylight to a writing desk and a queen bed.",
    details: [
      ["Upholstered bed", 1.07, 5.07, 3.6],
      ["Reading light", 1.96, 5.91, 4.98],
      ["Writing desk", -1.7, 5.04, 5.26],
    ],
  },
  {
    name: "Twin bedroom",
    from: 31.5,
    stop: 34.81,
    note: "Two beds share a bedside table. Each desk has a view through the front screen.",
    details: [
      ["Twin bed", 6.8, 5, 2.63],
      ["Bedside table", 7.96, 4.88, 3.59],
      ["Window desk", 5.66, 5.1, 5.43],
    ],
  },
  {
    name: "Upper gallery",
    from: 36.35,
    stop: 38.8,
    note: "The gallery connects both bedrooms to the shared shower room and terrace stair landing.",
    details: [["Stair guard", -4.68, 5.41, -1.61]],
  },
  {
    name: "Dressing room",
    from: 41.42,
    stop: 42.68,
    note: "Open wardrobes frame a quiet place to get ready.",
    details: [
      ["Hanging rail", -2.04, 6.47, -1.77],
      ["Upholstered ottoman", -2.12, 4.74, -3.41],
      ["Walnut drawers", -2.54, 4.99, -1.84],
    ],
  },
  {
    name: "Main bedroom",
    from: 44.05,
    stop: 44.95,
    note: "An upholstered headboard runs behind both bedside tables.",
    details: [
      ["Woven coverlet", 1.56, 5.18, -4.01],
      ["Linen headboard", 2.5, 5.71, -1.7],
      ["Bedside pendant", 4.39, 5.61, -2.24],
      ["Walnut nightstand", 4.39, 4.94, -2.24],
    ],
  },
  {
    name: "Ensuite bath",
    from: 46.42,
    stop: 47.72,
    note: "Timber fins filter the light beside a freestanding bath.",
    details: [
      ["Stone soaking tub", 7.34, 4.9, -2.09],
      ["Floor mixer", 6.61, 5.15, -3.67],
      ["Floating vanity", 5.62, 5.08, -3.1],
      ["Backlit mirror", 5.39, 6.1, -2.86],
      ["Privacy screen", 8.72, 6, -3.85],
    ],
  },
  {
    name: "Pergola lounge",
    from: 51.55,
    stop: 54.17,
    note: "A timber canopy shades the outdoor sofa and the drinks counter.",
    details: [
      ["Garden sofa", 4.81, 5.1, -11],
      ["Timber pergola", 5.8, 7.46, -11],
      ["Drinks station", 5.8, 5.29, -8.68],
    ],
  },
  {
    name: "Open-air cinema",
    from: 55.33,
    stop: 56.34,
    note: "A projection screen faces inward to keep the evening view open.",
    details: [
      ["Cinema screen", 8.23, 6, -11],
      ["Soundbar", 8.03, 5.04, -11],
    ],
  },
  {
    name: "Outdoor dining",
    from: 57.56,
    stop: 58.98,
    note: "Six seats overlook the pool beside the planted edge.",
    details: [
      ["Dining table", 5.88, 5.08, -15.13],
      ["Herb border", 6.49, 5.11, -17.18],
    ],
  },
  {
    name: "Roof garden",
    from: 60.15,
    stop: 62.14,
    note: "Layered planting shelters a pair of reading chairs away from the screen.",
    details: [
      ["Garden chairs", -5.12, 5.05, -9.94],
      ["Stone planter", -8.26, 4.7, -12.27],
    ],
  },
  {
    name: "Sun deck",
    from: 63.1,
    stop: 64.1,
    note: "The timber floor extends outside to a pair of poolside loungers.",
    details: [
      ["Sun loungers", -5.13, 4.87, -14.71],
      ["Side table", -6, 4.8, -14.13],
      ["Deck boards", 0.5, 4.28, -13.55],
    ],
  },
  {
    name: "Pool terrace",
    from: 65.45,
    stop: 68,
    note: "The far edge of the pool meets the last light over the hills.",
    details: [["Plunge pool", 0.8, 4.25, -16.7]],
  },
];
export function frameAt(t: number) {
  return Math.min(68, t * 68.8);
}
export function chapterAt(frame: number) {
  return guide.reduce((j, c, i) => (frame >= c.from ? i : j), 0);
}
export type Highlight = { name: string; x: number; y: number; side: number };
export type View = { step: number; pins: Highlight[] };
