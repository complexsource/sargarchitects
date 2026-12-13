import { data, services, img } from "../catalog";

export const rooms = [
  {
    id: "lighting",
    name: "Living room",
    title: "A lower light after dusk",
    alt: "A cluster of opal pendants above the Canopy House lounge at sunset",
    service: "lighting-design",
    copy: "The pendant cluster gathers the seating around a pool of light. A separate light over the dining table lets someone finish a drawing while the rest of the family settles in for the evening.",
  },
  {
    id: "joinery",
    name: "Library",
    title: "A desk with room to think",
    alt: "A timber writing desk facing built-in bookshelves and a reading lamp",
    service: "bespoke-joinery",
    copy: "The shelf grid leaves a few taller openings for objects and large books. A freestanding desk gives the reader a clear work surface and enough space to pull the chair back to reach the shelves.",
  },
  {
    id: "kitchen",
    name: "Kitchen",
    title: "The cook faces the table",
    alt: "Stone island with a brass tap, timber cabinets and upholstered stools",
    service: "interior-design",
    copy: "The sink moves to the island so the cook can talk to someone at the counter. Tall storage stays against the wall, leaving the view between the kitchen and dining room open.",
  },
  {
    id: "terrace",
    name: "Terrace",
    title: "A cinema under the pergola",
    alt: "Outdoor cinema beneath a timber pergola beside the rooftop dining table",
    service: "terrace-design",
    copy: "A solid wall takes the screen, leaving the long edge open to the sunset. The table sits to one side so guests can move from dinner to the lounge without crossing the projection.",
  },
];
export const briefs: Record<string, string[]> = {
  "villa-design": [
    "Plot dimensions and road edge",
    "Preferred garden activities",
    "Rooms needed on the entrance level",
  ],
  "space-planning": [
    "Measured plan",
    "Furniture to retain",
    "Where two activities conflict",
  ],
  "kitchen-design": [
    "Cooking routines and appliances",
    "Storage for daily and occasional use",
    "Existing water and electrical points",
  ],
  "workplace-design": [
    "Peak attendance by team",
    "Building fit-out conditions",
    "Confidential and public activities",
  ],
  "courtyard-design": [
    "Views from neighbouring rooms",
    "Preferred seat and time of use",
    "Planting and maintenance needs",
  ],
  architecture: [
    "A site plan or survey, if available",
    "Photos looking towards each neighbouring building",
    "A note on what you want to see from the main rooms",
  ],
  "residential-design": [
    "Who will live here now and in a few years",
    "One busy morning described room by room",
    "A list of spaces that need quiet or privacy",
  ],
  "interior-design": [
    "Room dimensions and photographs in daylight",
    "Measurements of furniture you want to keep",
    "A finish you like and one you find hard to maintain",
  ],
  "commercial-architecture": [
    "A floor plan and any landlord requirements",
    "Expected visitor numbers and staffing at peak times",
    "The route for deliveries, stock and waste",
  ],
  "landscape-design": [
    "Photos showing where shade falls during the day",
    "Trees and views you want to preserve",
    "How much time you can give to garden care",
  ],
  visualisation: [
    "The latest drawings with dimensions",
    "Two or three viewpoints you want to test",
    "The material or layout choice the images should resolve",
  ],
  "renovation-design": [
    "An existing plan and photos of the rooms",
    "Features you would regret losing",
    "Rooms that need to stay usable during the work",
  ],
  "lighting-design": [
    "A furniture plan, even a rough sketch",
    "Photos of glare or dark spots at different times",
    "The activities that share a room after sunset",
  ],
  "bespoke-joinery": [
    "A photo of the wall and its sockets",
    "Sizes of the largest items to store",
    "Appliance models and any hardware preferences",
  ],
  "terrace-design": [
    "Roof drawings and photos of access points",
    "The views you want to keep or screen",
    "How many people you usually host outside",
  ],
};
export const groups = [
  {
    name: "All services",
    items: services.map((s) => s[0]),
    note: "Browse the full scope or choose the kind of space you’re working on.",
  },
  {
    name: "New home",
    items: [
      "villa-design",
      "courtyard-design",
      "residential-design",
      "architecture",
      "interior-design",
      "landscape-design",
      "visualisation",
    ],
    note: "Start with the household and the site. Test the footprint, room connections and garden together before deciding on finishes.",
  },
  {
    name: "Renovation",
    items: [
      "space-planning",
      "kitchen-design",
      "renovation-design",
      "interior-design",
      "bespoke-joinery",
      "lighting-design",
    ],
    note: "Identify what you want to keep. Then compare a change of layout with smaller improvements to storage and lighting.",
  },
  {
    name: "Interiors",
    items: [
      "kitchen-design",
      "space-planning",
      "interior-design",
      "bespoke-joinery",
      "lighting-design",
      "visualisation",
    ],
    note: "Place the furniture first. That gives cabinets, task lights and electrical points a specific purpose in each room.",
  },
  {
    name: "Work & culture",
    items: [
      "workplace-design",
      "commercial-architecture",
      "architecture",
      "lighting-design",
      "visualisation",
    ],
    note: "Trace a visitor’s first five minutes alongside a staff member’s working day. The two routes often need different entrances, storage and lighting.",
  },
  {
    name: "Outdoor spaces",
    items: [
      "courtyard-design",
      "landscape-design",
      "terrace-design",
      "lighting-design",
    ],
    note: "Choose where to sit at the hottest time of day and where to gather after dark. Plan the shade, planting and paths around those places.",
  },
];
const byProject: Record<string, string[]> = {
  "canopy-house": [
    "villa-design",
    "kitchen-design",
    "residential-design",
    "terrace-design",
    "bespoke-joinery",
  ],
  "arc-residence": [
    "space-planning",
    "interior-design",
    "renovation-design",
    "lighting-design",
  ],
  "earth-gallery": ["commercial-architecture", "lighting-design"],
  "still-garden": ["courtyard-design", "landscape-design", "lighting-design"],
  "saffron-fold": ["architecture", "residential-design", "bespoke-joinery"],
  "fir-and-frost": ["residential-design", "interior-design", "lighting-design"],
  "salt-arcade": ["architecture", "landscape-design", "visualisation"],
  "northlight-works": [
    "workplace-design",
    "commercial-architecture",
    "lighting-design",
    "visualisation",
  ],
  "rain-loom": ["residential-design", "terrace-design", "bespoke-joinery"],
  "dune-vessels": ["architecture", "interior-design", "landscape-design"],
};
export function projectServices(slug: string) {
  return services.filter((s) => byProject[slug]?.includes(s[0]));
}
export function serviceImage(service: (typeof services)[number]) {
  const room = rooms.find(
    (r) =>
      r.service === service[0] ||
      (service[0] === "kitchen-design" && r.id === "kitchen"),
  );
  const project = data.projects[service[7]];
  return room
    ? {
        src: "/services/" + room.id + ".webp",
        alt: room.alt,
        caption: "Canopy House · " + room.name,
      }
    : { src: img(service[7]), alt: project.alt, caption: project.name };
}
