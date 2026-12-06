/**
 * The Cosmic House gemstore — the nine planetary stones (navaratna) and the
 * substitute stones that do the same work for less.
 *
 * Every stone here is chosen the way Sutapa ji recommends one: by the graha
 * that needs strengthening in the birth chart, not by what looks pretty.
 */

export type Gem = {
  id: string;
  name: string;
  sanskrit: string;
  planet: string;
  planetSymbol: string;
  /** Colour stops used to draw the stone, light to deep. */
  colors: [string, string, string];
  /** The cut the stone is drawn in. */
  cut: "round" | "oval" | "cushion" | "step" | "cabochon";
  /** Price in Indian rupees, for the stone alone. */
  price: number;
  carat: string;
  metal: string;
  finger: string;
  day: string;
  mantra: string;
  blurb: string;
  wearFor: string[];
  note?: string;
};

const INR = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** Rupees formatted the Indian way: ₹10,000. */
export const inr = (rupees: number) => `₹${INR.format(rupees)}`;

export const GEMS: Gem[] = [
  {
    id: "ruby",
    name: "Ruby",
    sanskrit: "Manik",
    planet: "Sun",
    planetSymbol: "☉",
    colors: ["#ff8a9c", "#d81b3c", "#6d0518"],
    cut: "round",
    price: 10000,
    carat: "3.5 ct and above",
    metal: "Gold",
    finger: "Ring finger",
    day: "Sunday, at sunrise",
    mantra: "Om Suryaya Namaha",
    blurb:
      "The stone of the Sun — authority, vitality and the confidence to be seen. Worn when the Sun is weak or afflicted in the chart.",
    wearFor: [
      "Low confidence or a sense of being overlooked at work",
      "Weak or debilitated Sun in the kundli",
      "Leadership roles, government and public work",
    ],
  },
  {
    id: "pearl",
    name: "Pearl",
    sanskrit: "Moti",
    planet: "Moon",
    planetSymbol: "☾",
    colors: ["#ffffff", "#e8e4f4", "#b3aecb"],
    cut: "cabochon",
    price: 3500,
    carat: "5 ct and above",
    metal: "Silver",
    finger: "Little finger",
    day: "Monday evening",
    mantra: "Om Chandraya Namaha",
    blurb:
      "The Moon's stone — calm, sleep, emotional steadiness and a settled mind. The gentlest of the nine and safe for almost every chart.",
    wearFor: [
      "Restless sleep, anxiety or a mind that will not quieten",
      "Weak Moon or a difficult dasha of the Moon",
      "New mothers, and anyone caring for an ageing parent",
    ],
  },
  {
    id: "red-coral",
    name: "Red Coral",
    sanskrit: "Moonga",
    planet: "Mars",
    planetSymbol: "♂",
    colors: ["#ffb59b", "#ff5b45", "#8d1207"],
    cut: "cabochon",
    price: 5000,
    carat: "5 ct and above",
    metal: "Gold or copper",
    finger: "Ring finger",
    day: "Tuesday morning",
    mantra: "Om Mangalaya Namaha",
    blurb:
      "Mars in stone form — courage, stamina and the resolve to finish what you start. Traditionally worn for Mangal dosha in marriage matching.",
    wearFor: [
      "Mangal dosha, or a delayed marriage",
      "Property and land matters that will not move",
      "Low energy, or a health worry needing stamina",
    ],
    note: "Avoid without a chart check if Mars is already strong.",
  },
  {
    id: "emerald",
    name: "Emerald",
    sanskrit: "Panna",
    planet: "Mercury",
    planetSymbol: "☿",
    colors: ["#a8f0c6", "#1fa971", "#04502f"],
    cut: "step",
    price: 11000,
    carat: "3 ct and above",
    metal: "Gold",
    finger: "Little finger",
    day: "Wednesday morning",
    mantra: "Om Budhaya Namaha",
    blurb:
      "Mercury's stone — speech, memory, commerce and clear thinking. A favourite for students, traders and anyone whose work is words.",
    wearFor: [
      "Exams, higher study and research",
      "Business dealings that keep going wrong",
      "Nervousness before speaking or negotiating",
    ],
  },
  {
    id: "yellow-sapphire",
    name: "Yellow Sapphire",
    sanskrit: "Pukhraj",
    planet: "Jupiter",
    planetSymbol: "♃",
    colors: ["#fff3b0", "#f2c531", "#8a6704"],
    cut: "cushion",
    price: 12000,
    carat: "4 ct and above",
    metal: "Gold",
    finger: "Index finger",
    day: "Thursday morning",
    mantra: "Om Gurave Namaha",
    blurb:
      "Jupiter's stone — wisdom, marriage, children and a settled home. The most requested stone at Cosmic House, and the one that most needs a real chart reading first.",
    wearFor: [
      "Marriage prospects and family harmony",
      "Delay in children, or education of a child",
      "Guidance and teaching work, and long-term planning",
    ],
  },
  {
    id: "diamond",
    name: "Diamond",
    sanskrit: "Heera",
    planet: "Venus",
    planetSymbol: "♀",
    colors: ["#ffffff", "#eef4ff", "#b9c8dc"],
    cut: "round",
    price: 46000,
    carat: "1 ct and above",
    metal: "Platinum or white gold",
    finger: "Middle finger",
    day: "Friday morning",
    mantra: "Om Shukraya Namaha",
    blurb:
      "Venus in its purest form — love, comfort, harmony in the home and the ease of being admired. The most expensive of the nine, and the one most often exchanged for a substitute.",
    wearFor: [
      "Marriage and partnership harmony",
      "Creative work, design, music and beauty trades",
      "A home that feels unsettled",
    ],
    note: "Very costly. Ask about white zircon first — the classical substitute for Heera.",
  },
  {
    id: "blue-sapphire",
    name: "Blue Sapphire",
    sanskrit: "Neelam",
    planet: "Saturn",
    planetSymbol: "♄",
    colors: ["#a9c8ff", "#2b52c4", "#101a52"],
    cut: "oval",
    price: 15000,
    carat: "3 ct and above",
    metal: "Silver or panchdhatu",
    finger: "Middle finger",
    day: "Saturday evening",
    mantra: "Om Shanaishcharaya Namaha",
    blurb:
      "The fastest acting of the nine — discipline, patience and the end of a long Sade Sati. Never worn on a guess; it is tested for a week first.",
    wearFor: [
      "Sade Sati and long Saturn dashas",
      "Career stagnation and heavy responsibility",
      "Chronic delay in a matter that matters",
    ],
    note: "Recommended only after a trial period — ask before buying.",
  },
  {
    id: "hessonite",
    name: "Hessonite",
    sanskrit: "Gomed",
    planet: "Rahu",
    planetSymbol: "☊",
    colors: ["#ffe0ad", "#c98a1e", "#5a3200"],
    cut: "round",
    price: 8500,
    carat: "4 ct and above",
    metal: "Silver",
    finger: "Middle finger",
    day: "Saturday night",
    mantra: "Om Rahave Namaha",
    blurb:
      "Rahu's stone — clarity where there is confusion, and protection in uncertain phases. Often prescribed during Rahu dasha or kaal sarp yoga.",
    wearFor: [
      "Rahu dasha and kaal sarp yoga",
      "Confusion, obsession or a maze of choices",
      "Sudden changes of place, job or direction",
    ],
  },
  {
    id: "cats-eye",
    name: "Cat's Eye",
    sanskrit: "Lehsunia",
    planet: "Ketu",
    planetSymbol: "☋",
    colors: ["#e7f0d9", "#93a878", "#333f24"],
    cut: "cabochon",
    price: 7500,
    carat: "4 ct and above",
    metal: "Silver",
    finger: "Middle finger",
    day: "Tuesday night",
    mantra: "Om Ketave Namaha",
    blurb:
      "Ketu's stone — for detachment, intuition and the end of repeating patterns. Quiet, strange and often exactly what a stuck chart needs.",
    wearFor: [
      "Ketu dasha and spiritual restlessness",
      "Repeating patterns that will not break",
      "Sudden loss of interest in old work",
    ],
  },
];

export type Substitute = {
  id: string;
  /** The substitute stone, or the pair of stones that serve the same graha. */
  name: string;
  planet: string;
  planetSymbol: string;
  /** Already formatted — one graha has two grades at two prices. */
  price: string;
  colors: [string, string];
};

/**
 * The classical upratna substitutes for the nine, at Cosmic House prices.
 * A substitute is never sold on its own — the chart decides which one.
 */
export const SUBSTITUTES: Substitute[] = [
  {
    id: "red-garnet",
    name: "Red Garnet",
    planet: "Sun",
    planetSymbol: "☉",
    price: "₹2,500",
    colors: ["#f0645a", "#6d0f12"],
  },
  {
    id: "moonstone-opal",
    name: "Moonstone / Opal",
    planet: "Moon",
    planetSymbol: "☾",
    price: "₹2,200 / ₹11,000",
    colors: ["#eef0ff", "#a9b4cf"],
  },
  {
    id: "red-carnelian",
    name: "Red Carnelian",
    planet: "Mars",
    planetSymbol: "♂",
    price: "₹1,400",
    colors: ["#ff9a63", "#8c2a07"],
  },
  {
    id: "yellow-topaz-citrine",
    name: "Yellow Topaz / Citrine",
    planet: "Jupiter",
    planetSymbol: "♃",
    price: "₹2,000",
    colors: ["#ffe58a", "#a9760a"],
  },
  {
    id: "amethyst-iolite",
    name: "Amethyst / Iolite",
    planet: "Saturn",
    planetSymbol: "♄",
    price: "₹2,800",
    colors: ["#b79bff", "#3f2a86"],
  },
  {
    id: "peridot",
    name: "Peridot",
    planet: "Mercury",
    planetSymbol: "☿",
    price: "₹3,500",
    colors: ["#c6f08a", "#4d7a12"],
  },
  {
    id: "tigers-eye",
    name: "Tiger's Eye",
    planet: "Ketu",
    planetSymbol: "☋",
    price: "₹1,500",
    colors: ["#e8b46a", "#5a3208"],
  },
  {
    id: "white-zircon",
    name: "White Zircon",
    planet: "Venus",
    planetSymbol: "♀",
    price: "₹3,500",
    colors: ["#ffffff", "#b9c6d6"],
  },
  {
    id: "orange-zircon",
    name: "Orange Zircon / Spessartite",
    planet: "Rahu",
    planetSymbol: "☊",
    price: "₹3,000",
    colors: ["#ffc98a", "#8a4300"],
  },
];

/** The three steps from enquiry to a consecrated stone in the post. */
export const ORDER_STEPS = [
  {
    title: "Share your birth details",
    body: "Date, exact time and place of birth on WhatsApp. If you have had a reading with Sutapa ji, just say so.",
  },
  {
    title: "The stone is chosen from the chart",
    body: "Which graha needs strengthening, how many carats, which metal and which finger — and whether a substitute will do the same work.",
  },
  {
    title: "Set, energised and couriered",
    body: "The stone is set in the metal your chart asks for, energised with its mantra on its own day, and sent insured across India.",
  },
] as const;
