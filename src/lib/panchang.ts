/**
 * Client-side Panchang (Vedic almanac) calculations.
 *
 * Sun and moon geocentric longitudes are computed with the low-precision
 * series from Meeus, *Astronomical Algorithms* (ch. 25 for the Sun, a
 * truncated ch. 47 table for the Moon). Accuracy is a couple of arc-minutes,
 * which lands within a minute or two of the real tithi / nakshatra boundary —
 * plenty for a daily almanac, and it needs no API key or network call.
 *
 * All calendar labels (Var, date) follow Indian Standard Time.
 */

const DEG = Math.PI / 180;
const MS_PER_DAY = 86_400_000;
const SYNODIC_MONTH = 29.530588853;

/**
 * Lahiri ayanamsa — the offset from tropical to sidereal (nirayana)
 * longitudes. Nakshatra and yoga are defined on the sidereal zodiac, so this
 * is applied to them (tithi and karana use the Moon–Sun *difference*, where
 * the ayanamsa cancels out). Calibrated to the published value 24.2378° for
 * late 2026, precessing at the standard 50.29″ per year.
 */
function lahiriAyanamsa(t: number): number {
  return 23.864 + t * 100 * 0.0139696;
}

/** UTC+5:30 — panchang days follow IST regardless of the visitor's timezone. */
export const IST_OFFSET_MS = 330 * 60_000;

function norm360(deg: number): number {
  const d = deg % 360;
  return d < 0 ? d + 360 : d;
}

function toJulian(date: Date): number {
  return date.getTime() / MS_PER_DAY + 2440587.5;
}

function julianCenturies(jd: number): number {
  return (jd - 2451545) / 36525;
}

/** Apparent geocentric longitude of the Sun in degrees. */
function sunLongitude(t: number): number {
  const meanLon = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
  const m =
    (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * DEG;
  const centre =
    (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m) +
    (0.019993 - 0.000101 * t) * Math.sin(2 * m) +
    0.000289 * Math.sin(3 * m);
  const omega = (125.04 - 1934.136 * t) * DEG;
  return norm360(meanLon + centre - 0.00569 - 0.00478 * Math.sin(omega));
}

/** Truncated ELP series for the Moon's longitude: [coef(1e-6°), D, M, M', F]. */
const MOON_TERMS: number[][] = [
  [6288774, 0, 0, 1, 0],
  [1274027, 2, 0, -1, 0],
  [658314, 2, 0, 0, 0],
  [213618, 0, 0, 2, 0],
  [-185116, 0, 1, 0, 0],
  [-114332, 0, 0, 0, 2],
  [58793, 2, 0, -2, 0],
  [57066, 2, -1, -1, 0],
  [53322, 2, 0, 1, 0],
  [45758, 2, -1, 0, 0],
  [-40923, 0, 1, -1, 0],
  [-34720, 1, 0, 0, 0],
  [-30383, 0, 1, 1, 0],
  [15327, 2, 0, 0, -2],
  [-12528, 0, 0, 1, 2],
  [10980, 0, 0, 1, -2],
  [10675, 4, 0, -1, 0],
  [10034, 0, 0, 3, 0],
  [8548, 4, 0, -2, 0],
  [-7888, 2, 1, -1, 0],
  [-6766, 2, 1, 0, 0],
  [-5163, 1, 0, -1, 0],
  [4987, 1, 1, 0, 0],
  [4036, 2, -1, 1, 0],
  [3994, 2, 0, 2, 0],
  [3861, 4, 0, 0, 0],
  [3665, 2, 0, -3, 0],
  [-2689, 0, 1, -2, 0],
  [-2602, 2, 0, -1, 2],
  [2390, 2, -1, -2, 0],
  [-2348, 1, 0, 1, 0],
  [2236, 2, -2, 0, 0],
  [-2120, 0, 1, 2, 0],
  [-2069, 0, 2, 0, 0],
  [2048, 2, -2, -1, 0],
  [-1773, 2, 0, 1, -2],
  [-1595, 2, 0, 0, 2],
  [1215, 4, -1, -1, 0],
  [-1110, 0, 0, 2, 2],
  [-892, 3, 0, -1, 0],
  [-810, 2, 1, 1, 0],
  [759, 4, -1, -2, 0],
  [-713, 0, 2, -1, 0],
  [-700, 2, 2, -1, 0],
  [691, 2, 1, -2, 0],
  [596, 2, -1, 0, -2],
  [549, 4, 0, 1, 0],
  [537, 0, 0, 4, 0],
  [520, 4, -1, 0, 0],
  [-487, 1, 0, -2, 0],
  [-399, 2, 1, 0, -2],
  [-381, 0, 0, 2, -2],
  [351, 3, 1, -1, 0],
  [-340, 3, 0, -2, 0],
  [330, 4, 0, -3, 0],
  [327, 2, -1, 2, 0],
  [-323, 0, 2, 1, 0],
  [299, 1, 1, -1, 0],
  [294, 2, 0, 3, 0],
];

/** Geocentric longitude of the Moon in degrees. */
function moonLongitude(t: number): number {
  const L =
    218.3164477 + 481267.88123421 * t - 0.0015786 * t * t;
  const D =
    (297.8501921 + 445267.1114034 * t - 0.0018819 * t * t) * DEG;
  const M =
    (357.5291092 + 35999.0502909 * t - 0.0001536 * t * t) * DEG;
  const Mp =
    (134.9633964 + 477198.8675055 * t + 0.0087414 * t * t) * DEG;
  const F =
    (93.272095 + 483202.0175233 * t - 0.0036539 * t * t) * DEG;
  const e = 1 - 0.002516 * t - 0.0000074 * t * t;

  let sum = 0;
  for (const [coef, d, m, mp, f] of MOON_TERMS) {
    const arg = d * D + m * M + mp * Mp + f * F;
    let c = coef;
    if (m === 1 || m === -1) c *= e;
    else if (m === 2 || m === -2) c *= e * e;
    sum += c * Math.sin(arg);
  }

  const A1 = (119.75 + 131.849 * t) * DEG;
  const A2 = (53.09 + 479264.29 * t) * DEG;
  sum += 3958 * Math.sin(A1) + 1962 * Math.sin(F - L * DEG) + 318 * Math.sin(A2);

  return norm360(L + sum / 1e6);
}

const SHUKLA_TITHIS = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
  "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
  "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
];

const KRISHNA_TITHIS = [
  "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
  "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
  "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya",
];

const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni",
  "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha",
  "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
  "Dhanishtha", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada",
  "Revati",
];

const YOGAS = [
  "Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda",
  "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata",
  "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana", "Parigha",
  "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra",
  "Vaidhriti",
];

const MOVING_KARANAS = [
  "Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti (Bhadra)",
];

const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

/** Lord of each weekday, in the traditional order starting Sunday. */
const VAR_GRAHAS = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani"];

function karanaName(k: number): string {
  // 56 moving karanas (k = 1…56, a clean 8×7 cycle starting at Bava) plus
  // four that occur exactly once per lunar month.
  if (k === 0) return "Kimstughna";
  if (k === 57) return "Shakuni";
  if (k === 58) return "Chatushpada";
  if (k === 59) return "Naga";
  return MOVING_KARANAS[(k - 1) % 7];
}

function phaseName(elongation: number): string {
  if (elongation < 7 || elongation >= 353) return "New Moon";
  if (elongation < 83) return "Waxing Crescent";
  if (elongation < 97) return "First Quarter";
  if (elongation < 173) return "Waxing Gibbous";
  if (elongation < 187) return "Full Moon";
  if (elongation < 263) return "Waning Gibbous";
  if (elongation < 277) return "Last Quarter";
  return "Waning Crescent";
}

export type PanchangDay = {
  /** Full IST calendar date, e.g. "Tuesday, 6 October 2026". */
  dateLabel: string;
  /** Var — weekday. */
  weekday: string;
  /** Traditional ruler of the weekday. */
  varGraha: string;
  /** e.g. "Ekadashi". */
  tithi: string;
  /** e.g. "Shukla". */
  paksha: string;
  nakshatra: string;
  /** 1–4. */
  pada: number;
  yoga: string;
  karana: string;
  phaseName: string;
  /** 0–100. */
  illumination: number;
  /** Days since new moon (0–29.5). */
  moonAge: number;
  waxing: boolean;
  /** Moon–Sun elongation in degrees (drives the drawn moon shape). */
  elongation: number;
};

export function computePanchang(at: Date): PanchangDay {
  const t = julianCenturies(toJulian(at));
  const sun = sunLongitude(t);
  const moon = moonLongitude(t);
  const elongation = norm360(moon - sun);

  const tithiIndex = Math.floor(elongation / 12);
  const paksha = tithiIndex < 15 ? "Shukla" : "Krishna";
  const tithi =
    tithiIndex < 15 ? SHUKLA_TITHIS[tithiIndex] : KRISHNA_TITHIS[tithiIndex - 15];

  // Sidereal positions for the star-based elements.
  const ayanamsa = lahiriAyanamsa(t);
  const moonSid = norm360(moon - ayanamsa);

  const nakStep = 360 / 27;
  const nakshatraIndex = Math.floor(moonSid / nakStep) % 27;
  const pada = Math.floor(((moonSid % nakStep) / nakStep) * 4) + 1;

  const yogaIndex = Math.floor(norm360(sun + moon - 2 * ayanamsa) / nakStep) % 27;

  const karanaIndex = Math.floor(elongation / 6) % 60;

  const illum = (1 - Math.cos(elongation * DEG)) / 2;

  // Calendar fields read from the IST wall clock of `at`.
  const ist = new Date(at.getTime() + IST_OFFSET_MS);
  const weekdayIndex = ist.getUTCDay();

  return {
    dateLabel: ist.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
    weekday: WEEKDAYS[weekdayIndex],
    varGraha: VAR_GRAHAS[weekdayIndex],
    tithi,
    paksha,
    nakshatra: NAKSHATRAS[nakshatraIndex],
    pada,
    yoga: YOGAS[yogaIndex],
    karana: karanaName(karanaIndex),
    phaseName: phaseName(elongation),
    illumination: Math.round(illum * 100),
    moonAge: (elongation / 360) * SYNODIC_MONTH,
    waxing: elongation < 180,
    elongation,
  };
}

export type MoonDay = {
  key: string;
  /** Short weekday label in IST, e.g. "Tue". */
  weekday: string;
  /** Day of month in IST. */
  day: number;
  elongation: number;
  waxing: boolean;
  isToday: boolean;
};

/**
 * The moon's shape for today plus the next `days - 1` IST days (sampled at
 * IST noon), so visitors can watch the shape change day by day.
 */
export function upcomingMoonDays(now: Date, days = 7): MoonDay[] {
  const istNow = new Date(now.getTime() + IST_OFFSET_MS);
  const year = istNow.getUTCFullYear();
  const month = istNow.getUTCMonth();
  const today = istNow.getUTCDate();

  const out: MoonDay[] = [];
  for (let i = 0; i < days; i++) {
    // Noon IST of that calendar day, as an absolute instant.
    const instant = new Date(
      Date.UTC(year, month, today + i, 12, 0, 0) - IST_OFFSET_MS,
    );
    const t = julianCenturies(toJulian(instant));
    const elongation = norm360(moonLongitude(t) - sunLongitude(t));
    const labelDate = new Date(instant.getTime() + IST_OFFSET_MS);
    out.push({
      key: `${i}-${labelDate.toISOString()}`,
      weekday: labelDate.toLocaleDateString("en-IN", {
        weekday: "short",
        timeZone: "UTC",
      }),
      day: labelDate.getUTCDate(),
      elongation,
      waxing: elongation < 180,
      isToday: i === 0,
    });
  }
  return out;
}

/* ————— Rashi (moon sign), rise/set timings ————— */

/** Where the Sun/Moon rise and set timings are cast for. */
export type Place = { name: string; lat: number; lon: number };

/** Cosmic House, Kolkata. */
export const PANCHANG_PLACE: Place = {
  name: "Kolkata",
  lat: 22.5726,
  lon: 88.3639,
};

const RASHIS = [
  "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
  "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena",
];

const IST_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * Formats an instant as an IST wall-clock time, e.g. "10:17 PM IST" —
 * with a short date appended when it falls on a different IST day than
 * `reference`.
 */
export function formatIST(at: Date, reference: Date): string {
  const d = new Date(at.getTime() + IST_OFFSET_MS);
  const r = new Date(reference.getTime() + IST_OFFSET_MS);
  const hh = d.getUTCHours();
  const mm = d.getUTCMinutes();
  const time = `${hh % 12 === 0 ? 12 : hh % 12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"} IST`;
  const sameDay =
    d.getUTCFullYear() === r.getUTCFullYear() &&
    d.getUTCMonth() === r.getUTCMonth() &&
    d.getUTCDate() === r.getUTCDate();
  return sameDay ? time : `${time}, ${d.getUTCDate()} ${IST_MONTHS[d.getUTCMonth()]}`;
}

/** Truncated ELP terms for the Moon's ecliptic latitude: [coef(1e-6°), D, M, M', F]. */
const MOON_LAT_TERMS: number[][] = [
  [5128122, 0, 0, 0, 1],
  [280602, 0, 0, 1, 1],
  [277693, 0, 0, 1, -1],
  [173237, 2, 0, 0, -1],
  [55413, 2, 0, -1, 1],
  [46271, 2, 0, -1, -1],
  [32573, 0, 0, 2, 1],
  [17198, 2, 0, 1, -1],
  [9266, 2, 0, 1, 1],
  [8822, 0, 0, 2, -1],
  [8216, 2, -1, 0, -1],
  [4324, 2, 0, -2, -1],
  [4200, 0, 0, -1, 1],
];

/** Geocentric ecliptic latitude of the Moon in degrees (a few arc-minutes). */
function moonLatitude(t: number): number {
  const D =
    (297.8501921 + 445267.1114034 * t - 0.0018819 * t * t) * DEG;
  const M =
    (357.5291092 + 35999.0502909 * t - 0.0001536 * t * t) * DEG;
  const Mp =
    (134.9633964 + 477198.8675055 * t + 0.0087414 * t * t) * DEG;
  const F =
    (93.272095 + 483202.0175233 * t - 0.0036539 * t * t) * DEG;
  const e = 1 - 0.002516 * t - 0.0000074 * t * t;

  let sum = 0;
  for (const [coef, d, m, mp, f] of MOON_LAT_TERMS) {
    let c = coef;
    if (m === 1 || m === -1) c *= e;
    else if (m === 2 || m === -2) c *= e * e;
    sum += c * Math.sin(d * D + m * M + mp * Mp + f * F);
  }
  return sum / 1e6;
}

/** Mean obliquity of the ecliptic in degrees. */
function obliquity(t: number): number {
  return 23.4392911 - 0.0130042 * t - 1.64e-7 * t * t;
}

type BodyPos = { ra: number; dec: number };

/** Ecliptic (λ, β) → equatorial (RA, Dec), both in degrees. */
function raDec(lambdaDeg: number, betaDeg: number, epsDeg: number): BodyPos {
  const lam = lambdaDeg * DEG;
  const bet = betaDeg * DEG;
  const eps = epsDeg * DEG;
  const ra = Math.atan2(
    Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps),
    Math.cos(lam),
  );
  const dec = Math.asin(
    Math.sin(bet) * Math.cos(eps) +
      Math.cos(bet) * Math.sin(eps) * Math.sin(lam),
  );
  return { ra: norm360(ra / DEG), dec: dec / DEG };
}

function sunPos(t: number): BodyPos {
  return raDec(sunLongitude(t), 0, obliquity(t));
}

function moonPos(t: number): BodyPos {
  return raDec(moonLongitude(t), moonLatitude(t), obliquity(t));
}

/** Greenwich mean sidereal time in degrees for a Julian date (UT). */
function gmstDeg(jd: number): number {
  const d = jd - 2451545;
  const t = d / 36525;
  return norm360(280.46061837 + 360.98564736629 * d + 0.000387933 * t * t);
}

function altitudeDeg(
  jd: number,
  body: BodyPos,
  lat: number,
  lon: number,
): number {
  const lst = norm360(gmstDeg(jd) + lon);
  const h = (lst - body.ra) * DEG;
  const phi = lat * DEG;
  const dec = body.dec * DEG;
  return (
    Math.asin(
      Math.sin(phi) * Math.sin(dec) +
        Math.cos(phi) * Math.cos(dec) * Math.cos(h),
    ) / DEG
  );
}

/**
 * Instants where the body's centre altitude crosses `h0` between `startMs`
 * and `endMs` — sampled every `stepMin` minutes, crossing linearly
 * interpolated (accurate to well under a minute near the horizon).
 */
function findCrossings(
  startMs: number,
  endMs: number,
  stepMin: number,
  h0: number,
  body: (t: number) => BodyPos,
  place: Place,
): { rises: Date[]; sets: Date[] } {
  const step = stepMin * 60_000;
  const rises: Date[] = [];
  const sets: Date[] = [];
  const value = (ms: number): number => {
    const jd = ms / MS_PER_DAY + 2440587.5;
    return altitudeDeg(jd, body(julianCenturies(jd)), place.lat, place.lon) - h0;
  };

  let prevMs = startMs;
  let prev = value(startMs);
  for (let ms = startMs + step; ms <= endMs; ms += step) {
    const cur = value(ms);
    if (prev !== cur && (prev < 0) !== (cur < 0)) {
      const at = new Date(prevMs + (ms - prevMs) * (prev / (prev - cur)));
      if (prev < 0) rises.push(at);
      else sets.push(at);
    }
    prevMs = ms;
    prev = cur;
  }
  return { rises, sets };
}

export type SkyTimings = {
  sunrise: Date | null;
  sunset: Date | null;
  moonrise: Date | null;
  moonset: Date | null;
};

/**
 * Sunrise, sunset, moonrise and moonset for the IST day containing `now`,
 * cast for `place` (Kolkata by default). The Moon's day runs long, so if it
 * does not rise (or set) during the IST day the next occurrence within the
 * following 36 hours is returned instead — `formatIST` then shows its date.
 */
export function skyTimings(now: Date, place: Place = PANCHANG_PLACE): SkyTimings {
  const istNow = new Date(now.getTime() + IST_OFFSET_MS);
  const dayStart =
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate(),
      0,
      0,
      0,
    ) - IST_OFFSET_MS;
  const dayEnd = dayStart + 24 * 3_600_000;

  // h0 = −0.833° for the Sun (refraction + semidiameter), +0.125° for the
  // Moon (refraction, offset by its horizontal parallax).
  const sun = findCrossings(dayStart, dayEnd, 5, -0.833, sunPos, place);
  const moon = findCrossings(dayStart, dayEnd, 5, 0.125, moonPos, place);

  if (moon.rises.length === 0 || moon.sets.length === 0) {
    const extra = findCrossings(
      dayEnd,
      dayEnd + 36 * 3_600_000,
      5,
      0.125,
      moonPos,
      place,
    );
    if (moon.rises.length === 0) moon.rises.push(...extra.rises);
    if (moon.sets.length === 0) moon.sets.push(...extra.sets);
  }

  return {
    sunrise: sun.rises[0] ?? null,
    sunset: sun.sets[0] ?? null,
    moonrise: moon.rises[0] ?? null,
    moonset: moon.sets[0] ?? null,
  };
}

function moonSidAt(ms: number): number {
  const jd = ms / MS_PER_DAY + 2440587.5;
  const t = julianCenturies(jd);
  return norm360(moonLongitude(t) - lahiriAyanamsa(t));
}

function rashiIndex(ms: number): number {
  return Math.floor(moonSidAt(ms) / 30) % 12;
}

/** Signed angular distance (−180…180] of the Moon's sidereal longitude from `angle`. */
function sidDelta(ms: number, angle: number): number {
  return (((moonSidAt(ms) - angle) % 360) + 540) % 360 - 180;
}

/**
 * The instant the Moon's sidereal longitude crosses `target`, within 60h of
 * `atMs` — a rashi can last up to ~55 hours.
 */
function findRashiBoundary(atMs: number, index: number, direction: 1 | -1): Date {
  const step = 10 * 60_000;
  const target = direction === 1 ? ((index + 1) % 12) * 30 : index * 30;
  let prevMs = atMs;
  let prevD = sidDelta(atMs, target);
  for (let dt = step; dt <= 60 * 3_600_000; dt += step) {
    const ms = atMs + direction * dt;
    if (rashiIndex(ms) !== index) {
      const d = sidDelta(ms, target);
      const frac = prevD / (prevD - d);
      return new Date(prevMs + (ms - prevMs) * frac);
    }
    prevMs = ms;
    prevD = sidDelta(ms, target);
  }
  return new Date(atMs);
}

export type RashiChange = {
  /** Rashi that just expired (or, for `nextChange`, the current one). */
  from: string;
  /** Rashi that began (or will begin). */
  to: string;
  /** Exact transition instant. */
  at: Date;
};

export type MoonRashi = {
  /** The Moon's rashi right now. */
  current: string;
  /** When the previous rashi expired and the current one began. */
  began: RashiChange;
  /** When the current rashi expires and the next one begins. */
  nextChange: RashiChange;
};

/**
 * The Moon's sidereal sign (rashi) at `at`, plus the exact transition
 * instants on either side — the previous sign's expiry is the current
 * sign's start, and vice versa.
 */
export function moonRashi(at: Date): MoonRashi {
  const atMs = at.getTime();
  const index = rashiIndex(atMs);
  return {
    current: RASHIS[index],
    began: {
      from: RASHIS[(index + 11) % 12],
      to: RASHIS[index],
      at: findRashiBoundary(atMs, index, -1),
    },
    nextChange: {
      from: RASHIS[index],
      to: RASHIS[(index + 1) % 12],
      at: findRashiBoundary(atMs, index, 1),
    },
  };
}
