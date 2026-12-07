import reviewsSnapshot from "./google-reviews.json";

export const WHATSAPP_NUMBER = "919123707579";
export const WHATSAPP_DISPLAY = "+91 91237 07579";

export const ASTROLOGER = {
  name: "Sutapa Das",
  title: "Jyotish Kanya",
  place: "Cosmic House",
  languages: ["Bengali", "Hindi", "English"],
  credentials: [
    "Ph.D. in Vedic Astrology",
    "Master's degree in Vedic Astrology",
    "Bachelor's degree in Vedic Astrology",
    "Parashari and Krishnamurti paddhati",
    "Kundli matching, muhurta and gemstone guidance",
  ],
};

/** How a written report reaches the client — each option is its own enquiry. */
export type DeliveryOption = {
  id: string;
  label: string;
  /** Fee for this delivery format, in rupees. */
  price?: string;
  note?: string;
};

export type Service = {
  id: string;
  name: string;
  price: string;
  duration: string;
  blurb: string;
  includes: string[];
  popular?: boolean;
  /** Shown as clickable delivery choices on the card (WhatsApp enquiry each). */
  deliveryOptions?: DeliveryOption[];
};

export const SERVICES: Service[] = [
  {
    id: "full-birth-chart",
    name: "Full birth chart reading",
    price: "₹1,800",
    duration: "30 minutes",
    popular: true,
    blurb:
      "A complete look at your kundli — lagna, the nine grahas, the dasha you are running now and the one coming next. Best if you have never had a proper reading before.",
    includes: [
      "Full kundli cast and read aloud",
      "Current and next mahadasha explained",
      "Two or three practical steps in writing",
    ],
  },
  {
    id: "marriage-matching",
    name: "Marriage & kundli matching",
    price: "₹2,100",
    duration: "75 minutes",
    blurb:
      "Both charts studied side by side — guna milan, mangal dosha and the parts no app can see. For families deciding with the head and the heart together.",
    includes: [
      "Guna milan with a spoken explanation",
      "Mangal dosha checked from both lagnas",
      "Remedies only where genuinely needed",
    ],
  },
  {
    id: "career-business",
    name: "Career & business reading",
    price: "₹1,500",
    duration: "20 minutes",
    blurb:
      "Which field suits your tenth house, when to change, when to hold. A grounded reading for job changes, business launches and study choices.",
    includes: [
      "Tenth house and dasha analysis",
      "Favourable windows for your next move",
      "Written summary after the sitting",
    ],
  },
  {
    id: "muhurta",
    name: "Muhurta — auspicious timing",
    price: "₹1,100",
    duration: "30 minutes",
    blurb:
      "For griha pravesh, weddings, naming days and business openings. One precise date and time, calculated properly, with alternatives.",
    includes: [
      "Panchang-based date selection",
      "One primary and two backup windows",
      "Short written note to share with family",
    ],
  },
  {
    id: "specific-question",
    name: "One specific question",
    price: "₹700",
    duration: "20 minutes",
    blurb:
      "Prashna for a single clear question — a property, a person, a decision this month. Quick, direct and grounded in the chart.",
    includes: [
      "One question answered deeply",
      "Prashna kundli where useful",
      "A clear yes, no or wait",
    ],
  },
  {
    id: "annual-reading",
    name: "Annual varshphal reading",
    price: "₹1,600",
    duration: "30 minutes",
    blurb:
      "Your year ahead month by month — the dashas that will colour each stretch, and the months that ask for care. Good to repeat every birthday.",
    includes: [
      "Month-wise varshphal breakdown",
      "Key dates for the year ahead",
      "Written summary in your language",
    ],
  },
  {
    id: "complete-report",
    name: "Complete Vedic Astrology Report",
    price: "From ₹5,000",
    duration: "Written report",
    blurb:
      "A complete written Vedic astrology report prepared from your birth chart — lagna, all nine grahas, the dasha timeline and the remedies that genuinely apply. Delivered as a PDF, or as a printed hard copy by courier.",
    includes: [
      "Full kundli with planetary positions",
      "Dasha timeline and favourable windows",
      "Remedies, gemstones and practical guidance",
    ],
    deliveryOptions: [
      { id: "pdf", label: "PDF version", price: "₹5,000" },
      {
        id: "hard-copy",
        label: "Hard Copy",
        price: "₹8,000",
        note: "+ delivery charges applicable*",
      },
    ],
  },
];

/** The one written report — also served on its own shareable page at /report. */
export const REPORT_SERVICE =
  SERVICES.find((s) => s.id === "complete-report") ?? SERVICES[SERVICES.length - 1];

/** WhatsApp enquiry for a report delivery choice (PDF or hard copy). */
export function reportEnquiry(
  service: Service,
  option: DeliveryOption,
): string {
  const delivery = option.note
    ? `${option.label} (delivery charges applicable)`
    : option.label;
  return [
    `Namaste Sutapa ji, I would like the ${service.name} — ${delivery}.`,
    `My birth details are: date ___, time ___, place ___.`,
    `Please let me know the fee and how to proceed.`,
  ].join(" ");
}

export const ZODIAC_SIGNS = [
  { name: "Aries", symbol: "♈", dateRange: "Mar 21 – Apr 19" },
  { name: "Taurus", symbol: "♉", dateRange: "Apr 20 – May 20" },
  { name: "Gemini", symbol: "♊", dateRange: "May 21 – Jun 20" },
  { name: "Cancer", symbol: "♋", dateRange: "Jun 21 – Jul 22" },
  { name: "Leo", symbol: "♌", dateRange: "Jul 23 – Aug 22" },
  { name: "Virgo", symbol: "♍", dateRange: "Aug 23 – Sep 22" },
  { name: "Libra", symbol: "♎", dateRange: "Sep 23 – Oct 22" },
  { name: "Scorpio", symbol: "♏", dateRange: "Oct 23 – Nov 21" },
  { name: "Sagittarius", symbol: "♐", dateRange: "Nov 22 – Dec 21" },
  { name: "Capricorn", symbol: "♑", dateRange: "Dec 22 – Jan 19" },
  { name: "Aquarius", symbol: "♒", dateRange: "Jan 20 – Feb 18" },
  { name: "Pisces", symbol: "♓", dateRange: "Feb 19 – Mar 20" },
] as const;

export type ZodiacSign = (typeof ZODIAC_SIGNS)[number]["name"];

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/** Social profiles for Cosmic House — rendered as icon links in the footer. */
export const SOCIALS = [
  {
    id: "facebook" as const,
    label: "Facebook",
    href: "https://www.facebook.com/share/1QP9ZVskaG/",
  },
  {
    id: "instagram" as const,
    label: "Instagram",
    href: "https://www.instagram.com/jyotishkanya.in?knvt=MTlnc2JwN2ZkNjB1bw==",
  },
];

/* ——————————————————————————————————————————————
 * Google Business Profile — Cosmic House
 * Fetched live from the Google listing on 6 October 2026.
 * —————————————————————————————————————————————— */

/** Link that opens the Google review composer for Cosmic House. */
export const GOOGLE_REVIEW_URL = "https://g.page/r/CYmpsxw5cMGHEBM/review";

/** The pinned Google Maps location of the chamber (shared pin). */
export const GOOGLE_MAPS_URL =
  "https://maps.app.goo.gl/bZ3akN4uaKghbwbK9?g_st=aw";

/**
 * Official Google Maps directions URL (Google's Maps URLs scheme, api=1),
 * pinned to the chamber's place id: opens Maps directions on any device —
 * browser or app — with no API key. Verified to resolve to the Cosmic House
 * listing with the full address as the destination.
 */
export const GOOGLE_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=4%2F57%2C+Gandhi+Colony%2C+Netaji+Nagar%2C+Kolkata%2C+West+Bengal+700092%2C+India&destination_place_id=ChIJXYQpiAlxAjoRiamzHDlwwYc";

/** Place id of the listing — used by the live Google reviews sync. */
export const GOOGLE_PLACE_ID = "ChIJXYQpiAlxAjoRiamzHDlwwYc";

/**
 * Portrait shown in the hub of the hero's zodiac wheel and in the bio card.
 * Tried in order: the image straight from its public link (always reachable
 * from the preview), then the local copy at public/astrologer.jpg, then the
 * photo published on jyotishkanya.in, and finally the original ॐ.
 */
export const HERO_PORTRAIT =
  "https://amethyst-generous-dove-16.mypinata.cloud/ipfs/bafkreidc2zcor5yjjxtwol6j3y4sqirfnwlozeoxqyawntjrozfk6sihdm";
export const HERO_PORTRAIT_LOCAL = "/astrologer.jpg";
export const HERO_PORTRAIT_FALLBACK = "/astrologer-site.jpg";
export const HERO_PORTRAIT_SOURCES = [
  HERO_PORTRAIT,
  HERO_PORTRAIT_LOCAL,
  HERO_PORTRAIT_FALLBACK,
];

export type GoogleReview = {
  author: string;
  rating?: number;
  text?: string;
  at?: number; // publish time, epoch ms
};

type ReviewsSnapshot = {
  syncedAt?: string;
  rating?: number;
  reviewCount?: number;
  reviews?: GoogleReview[];
};

/** Written by `npm run reviews` — the newest reviews from the Google listing. */
const snapshot = reviewsSnapshot as ReviewsSnapshot;

export const BUSINESS = {
  listingName: "Cosmic House - Astrologer Sutapa Das (Jyotish Kanya)",
  addressLine1: "4/57, Gandhi Colony",
  addressLine2: "Netaji Nagar, Kolkata, West Bengal 700092",
  fullAddress:
    "4/57, Gandhi Colony, Netaji Nagar, Kolkata, West Bengal 700092, India",
  plusCode: "F9J4+CC Kolkata, West Bengal",
  phone: WHATSAPP_DISPLAY,
  rating: snapshot.rating ?? 5,
  reviewCount: snapshot.reviewCount ?? 18,
};

/** When the saved review snapshot was last refreshed from Google. */
export const REVIEWS_SYNCED_AT = snapshot.syncedAt;

/**
 * Consultation timings exactly as they appear on the Google listing:
 * the physical chamber opens on one weekday, while online/phone
 * consultations run on other days.
 */
export const CONSULT_HOURS = {
  chamber: "Thursday · 11:00 AM – 3:00 PM IST",
  chamberClosed:
    "Closed on Monday, Tuesday, Wednesday, Friday, Saturday and Sunday",
  online: "Monday, Tuesday, Wednesday & Friday · any time of day",
  onlineClosed: "Online desk closed on Thursday, Saturday and Sunday",
  /** Day the hours above were confirmed against the Google listing. */
  confirmedOn: "6 October 2026",
};

/**
 * The most recent reviews from the Google listing, captured at the same
 * time as the hours above. They are replaced by the live sync as soon as
 * GOOGLE_PLACES_API_KEY is configured (see src/convex/googleReviews.ts).
 */
export const SEED_REVIEWS: GoogleReview[] = snapshot.reviews?.length
  ? snapshot.reviews
  : [
      {
        author: "Isha Nath",
        rating: 5,
        at: 1783080607062,
        text: "I had a wonderful time talking to her ❤️ and she elaborated everything accordingly ..",
      },
      {
        author: "Ayush Biswas",
        rating: 5,
        at: 1773752692228,
        text: "I'm thankful to Swarnali Das for her insightful astrological guidance. Her accurate analysis and professional approach truly helped me gain clarity. Highly recommended for anyone seeking genuine advice.",
      },
      {
        author: "Bishal Roy",
        rating: 5,
        at: 1773122002918,
        text: "Thank you so much for the guidance, it helped me a lot in my career as well as relation. Would definetly be your persistent client and friend. ❤️",
      },
      {
        author: "Taniya jebisow",
        rating: 5,
        at: 1773115903459,
        text: "Just wanted to take a moment and say how absolutely correct you are with all your readings. Everything you have told me about all the things in my life has been nothing but true to it's fullest. Thanks a ton — really accurate with whatever you say.",
      },
      {
        author: "Rajdeep Das",
        rating: 5,
        at: 1773113063399,
        text: "I had a very good experience at Cosmic House with Astrologer Sutapa Das. She listened carefully to my problems and gave practical guidance. Her predictions were clear and helpful. Highly recommended for anyone seeking genuine astrological consultation.",
      },
    ];
