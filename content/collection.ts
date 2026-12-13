export type Room = [
  name: string,
  use: string,
  x: number,
  z: number,
  width: number,
  depth: number,
  glass: string,
];
export type Level = {
  rooms: Room[];
  links: [number, number, number?][];
  entrance?: number;
};
export type Study = {
  slug: string;
  name: string;
  style: string;
  category: string;
  setting: string;
  form: string;
  palette: string[];
  idea: string;
  detail: string;
  materials: string;
  landscape: string;
  alt: string;
  levels: Level[];
  amenities: string[];
  angle: number;
  views: number[];
};
// Metres, increasing z towards the entrance. F/B/L/R specify glazed outer edges.
// A link joins two room indices. The optional third value gives the opening width.
export const collection: Study[] = [
  {
    views: [3, 2],
    slug: "saffron-fold",
    name: "Saffron Fold",
    style: "Contemporary Gujarati",
    setting: "Ahmedabad · Garden suburb",
    category: "Residential",
    form: "screen",
    angle: 0.48,
    palette: ["#bd6545", "#ffe1ad", "#9e482b", "#8a4630"],
    idea: "A brick lattice folds around the upper bedrooms of a family home. Two projecting wings frame an open court where everyone meets for tea.",
    detail:
      "Enter between the wings and the dining table is straight ahead. A turn to the left leads to the stair, leaving the sitting room free of through traffic. Upstairs, a library separates two bedrooms and borrows light through the perforated screen.",
    materials: "Terracotta lattice, honey teak, ivory stone and rust linen",
    landscape:
      "A shallow terracotta bowl marks the centre of the court. Low planting leaves the approach open while trees shade the outer walls.",
    amenities: ["Tea court", "Family library", "Two bedrooms", "Shared bath"],
    alt: "Red lattice screens above the recessed entry court and two garden wings",
    levels: [
      {
        entrance: 1,
        rooms: [
          ["Stair gallery", "stair", 0, 0, 3, 7, "L"],
          ["Family dining", "table", 3, 0, 7, 7, "FB"],
          ["Kitchen", "kitchen", 10, 0, 6, 7, "R"],
          ["Sitting room", "sofa", 0, 7, 6, 5, "FLR"],
          ["Tea court", "garden", 6, 7, 4, 5, ""],
          ["Study", "desk", 10, 7, 6, 5, "FRL"],
        ],
        links: [
          [0, 1],
          [1, 2, 3],
          [1, 3, 2],
          [1, 4, 2],
          [2, 5],
          [3, 4, 2],
          [4, 5, 2],
        ],
      },
      {
        rooms: [
          ["Landing", "stair", 0, 0, 3, 7, "FL"],
          ["Library", "books", 3, 0, 7, 7, "F"],
          ["Shared bath", "bath", 10, 0, 6, 4, "R"],
          ["Reading passage", "hall", 10, 4, 6, 3, "R"],
          ["Garden bedroom", "bed", 0, 7, 6, 5, "FL"],
          ["East bedroom", "bed", 10, 7, 6, 5, "FR"],
        ],
        links: [
          [0, 1],
          [1, 3, 2],
          [2, 3],
          [1, 4],
          [3, 5],
        ],
      },
    ],
  },
  {
    views: [2, 6],
    slug: "fir-and-frost",
    name: "Fir & Frost",
    style: "Nordic vernacular",
    setting: "Kumaon · Highland clearing",
    category: "Retreat",
    form: "gable",
    angle: -0.54,
    palette: ["#303b40", "#e8daba", "#925b33", "#586450"],
    idea: "A pair of steep charcoal roofs mark the ends of a low glazed link. One shelters the social life of a mountain cabin, the other a bedroom and sauna.",
    detail:
      "The hearth room occupies the taller front gable. A long window seat in the link offers a place to watch the weather change. At the quiet end, a washroom sits between the timber sauna and the sleeping space.",
    materials: "Blackened timber, pale pine, brushed steel and moss wool",
    landscape:
      "A stepping path runs between two small groves. The recessed link creates a sheltered place to sit outside the wind line of the gables.",
    amenities: ["Wood stove", "Sauna", "Window seat", "Forest suite"],
    alt: "Charcoal gabled cabin with a glazed timber link and a sheltered stone path",
    levels: [
      {
        entrance: 2,
        rooms: [
          ["Hearth room", "fire", 0, 4, 7, 7, "FLR"],
          ["Eat-in kitchen", "kitchen", 0, 0, 7, 4, "L"],
          ["Window seat", "bench", 7, 3, 5, 5, "FB"],
          ["Forest suite", "bed", 12, 5, 6, 5, "FR"],
          ["Washroom", "bath", 12, 0, 3, 5, ""],
          ["Sauna", "sauna", 15, 0, 3, 5, "R"],
        ],
        links: [
          [0, 1, 3],
          [0, 2, 2],
          [2, 3],
          [2, 4],
          [4, 5],
        ],
      },
    ],
  },
  {
    views: [1, 4],
    slug: "salt-arcade",
    name: "Salt Arcade",
    style: "Mediterranean revival",
    setting: "Diu · Coastal garden",
    category: "Residential",
    form: "arch",
    angle: -0.38,
    palette: ["#fff5da", "#f5f0e2", "#927255", "#377482"],
    idea: "A sequence of plaster arches frames a strip of blue water. The house bends around the pool so the dining room and bedroom both look into the garden.",
    detail:
      "The kitchen anchors the short arm of the L. From it, a wide opening leads into the long table room and on to a linen lounge. The bedroom occupies the far end of the arcade, with a separate bathing room behind it.",
    materials: "Lime plaster, sea-blue cloth, veined marble and olive wood",
    landscape:
      "The pool sits in the inside corner of the L. Stone coping doubles as a seat, and a pair of loungers faces away from the main entrance.",
    amenities: ["Arcaded windows", "Pool terrace", "Sun beds", "Private suite"],
    alt: "Ivory vaulted openings along an L-shaped pool house with turquoise water",
    levels: [
      {
        entrance: 0,
        rooms: [
          ["Linen lounge", "sofa", 0, 0, 7, 6, "FLB"],
          ["Long table", "table", 7, 0, 6, 6, "FB"],
          ["Kitchen", "kitchen", 13, 0, 5, 6, "R"],
          ["Pool terrace", "pool", 0, 6, 13, 7, ""],
          ["Sea suite", "bed", 13, 9, 5, 5, "FRL"],
          ["Bath", "bath", 13, 6, 5, 3, "R"],
        ],
        links: [
          [0, 1, 3.5],
          [1, 2, 2.8],
          [0, 3, 3],
          [1, 3, 2],
          [3, 4],
          [4, 5],
        ],
      },
    ],
  },
  {
    views: [2, 3],
    slug: "northlight-works",
    name: "Northlight Works",
    style: "Industrial modernism",
    setting: "Vadodara · Mill district",
    category: "Culture",
    form: "saw",
    angle: 0.6,
    palette: ["#99978a", "#d7d6c9", "#4b4540", "#bf5727"],
    idea: "A series of sawtooth roofs gives a small art institution a factory silhouette. The visitor route loops from a sculpture hall into a print studio and back past a café.",
    detail:
      "Twin exhibition rooms open off a broad foyer. The first has space to walk around freestanding work. The second brings visitors close to framed prints. A shared workshop table makes the process of mounting an exhibition visible from the café.",
    materials:
      "Board-marked concrete, blackened steel, smoked oak and burnt orange upholstery",
    landscape:
      "A sculpture court extends the gallery outside. Clumps of grass soften the edges of the paving and keep a clear axis to the entrance.",
    amenities: ["Sculpture hall", "Print room", "Workshop", "Café"],
    alt: "Sawtooth gallery roofs over steel-framed windows and a concrete sculpture court",
    levels: [
      {
        entrance: 0,
        rooms: [
          ["Foyer", "hall", 0, 6, 5, 5, "FL"],
          ["Sculpture hall", "art", 0, 0, 9, 6, "LB"],
          ["Print room", "prints", 9, 0, 6, 6, "B"],
          ["Workshop", "desk", 15, 0, 6, 7, "R"],
          ["Café", "cafe", 12, 7, 9, 5, "FR"],
          ["Sculpture court", "court", 5, 6, 7, 6, ""],
          ["Washroom", "wc", 18, 12, 3, 3, ""],
        ],
        links: [
          [0, 1, 3],
          [1, 2, 3],
          [2, 3, 2],
          [3, 4, 2],
          [4, 5, 3],
          [5, 0, 2],
          [1, 5, 3],
          [4, 6],
        ],
      },
    ],
  },
  {
    views: [1, 10],
    slug: "rain-loom",
    name: "Rain Loom",
    style: "Tropical modernism",
    setting: "Kochi · Backwater edge",
    category: "Residential",
    form: "eave",
    angle: -0.46,
    palette: ["#63462f", "#f2e0bc", "#a77442", "#365f54"],
    idea: "Long timber eaves cast a band of shade across a textile designer’s home. A studio with full-height garden glazing sits beside the family living space.",
    detail:
      "A stair along the side of the house takes folded samples from the studio to an upper reading room. The main suite opens to a planted loggia above the kitchen. A second, smaller outdoor room lies directly over the studio.",
    materials: "Teak battens, warm terrazzo, woven cane and deep green cotton",
    landscape:
      "A grove flanks the studio door. Upper planting is concentrated in pots so the veranda keeps a continuous strip of clear floor.",
    amenities: [
      "Design studio",
      "Two terraces",
      "Reading room",
      "Private bath",
    ],
    alt: "Broad timber roof above a planted veranda and a glazed garden atelier",
    levels: [
      {
        entrance: 1,
        rooms: [
          ["Stair", "stair", 0, 0, 3, 7, "FL"],
          ["Living room", "sofa", 3, 0, 7, 7, "FB"],
          ["Dining room", "table", 10, 0, 6, 6, "RB"],
          ["Kitchen", "kitchen", 10, 6, 6, 5, "FR"],
          ["Textile studio", "desk", 0, 7, 6, 5, "FLR"],
        ],
        links: [
          [0, 1],
          [1, 2, 3],
          [2, 3, 3],
          [1, 4, 1.8],
        ],
      },
      {
        rooms: [
          ["Landing", "stair", 0, 0, 3, 7, "FL"],
          ["Reading room", "books", 3, 3, 7, 4, "F"],
          ["Suite", "bed", 10, 0, 6, 6, "R"],
          ["Planted loggia", "garden", 10, 6, 6, 5, ""],
          ["Studio terrace", "benchOutside", 0, 7, 6, 5, ""],
          ["Bath", "bath", 3, 0, 7, 3, ""],
        ],
        links: [
          [0, 1],
          [1, 2],
          [2, 3, 2],
          [1, 4, 2],
          [1, 5],
        ],
      },
    ],
  },
  {
    views: [7, 5],
    slug: "dune-vessels",
    name: "Dune Vessels",
    style: "Desert minimalism",
    setting: "Kutch · Dry valley",
    category: "Retreat",
    form: "vault",
    angle: 0.39,
    palette: ["#cf9365", "#ffdfb7", "#875434", "#87442f"],
    idea: "Terracotta barrel vaults gather a small bathhouse around an open pool. Each chamber has a different pace, from a long soak to a quiet cup of tea.",
    detail:
      "Visitors change beside reception and pass through a tiled shower room before reaching the water. A second route follows the dry edge to the tea room. Treatment couches sit in a separate chamber behind the resting room.",
    materials: "Clay render, honed limestone, bronze and handwoven ochre cloth",
    landscape:
      "Low mineral beds keep the pool court open to the sky. A small cluster of shade trees marks the dry path back to reception.",
    amenities: ["Plunge court", "Treatment room", "Steam bench", "Tea room"],
    alt: "Ochre vaults and shaded glass openings around a desert bathhouse pool",
    levels: [
      {
        entrance: 0,
        rooms: [
          ["Reception", "hall", 0, 5, 5, 6, "FL"],
          ["Changing room", "bench", 0, 0, 5, 5, "L"],
          ["Shower room", "bath", 5, 0, 5, 5, ""],
          ["Steam room", "sauna", 10, 0, 4, 5, ""],
          ["Treatments", "spa", 14, 0, 6, 5, "R"],
          ["Resting room", "sofa", 14, 5, 6, 7, "FRL"],
          ["Plunge court", "pool", 5, 5, 9, 7, ""],
          ["Tea room", "cafe", 5, 12, 9, 4, "FRL"],
        ],
        links: [
          [0, 1],
          [1, 2],
          [2, 3],
          [2, 6, 2],
          [5, 4],
          [5, 6, 2],
          [0, 6, 2],
          [6, 7, 3],
        ],
      },
    ],
  },
];
