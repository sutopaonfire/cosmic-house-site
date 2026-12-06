#!/usr/bin/env node
/**
 * Pull the latest reviews for the Cosmic House Google Business Profile and
 * write them into src/lib/google-reviews.json, which the website reads for its
 * "Reviews · straight from Google" section.
 *
 * Usage:
 *   GOOGLE_PLACES_API_KEY=... npm run reviews
 *   npm run reviews -- --place-id ChIJ...   (override the listing)
 *
 * The key comes from Google Cloud → APIs & Services → Credentials, with the
 * "Places API (New)" enabled on the project. It can also live in .env as
 * GOOGLE_PLACES_API_KEY (or GOOGLE_MAPS_API_KEY).
 *
 * Note: the Places API returns at most five reviews per place, the ones Google
 * considers most relevant. That is enough to keep the site current; a full
 * review history needs the Business Profile API with OAuth, not this key.
 */

import { readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_FILE = path.join(ROOT, "src", "lib", "google-reviews.json");
const DEFAULT_PLACE_ID = "ChIJXYQpiAlxAjoRiamzHDlwwYc";

/** Minimal .env reader — no dependency, values never printed. */
async function readEnvFile(file) {
  if (!existsSync(file)) return {};
  const text = await readFile(file, "utf8");
  const values = {};
  for (const line of text.split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!match) continue;
    values[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
  return values;
}

function argValue(name) {
  const i = process.argv.indexOf(name);
  return i !== -1 ? process.argv[i + 1] : undefined;
}

const env = { ...(await readEnvFile(path.join(ROOT, ".env"))), ...process.env };
const apiKey =
  argValue("--key") ?? env.GOOGLE_PLACES_API_KEY ?? env.GOOGLE_MAPS_API_KEY;
const placeId =
  argValue("--place-id") ?? env.GOOGLE_PLACE_ID ?? DEFAULT_PLACE_ID;

if (!apiKey) {
  console.error(
    [
      "No Google Places API key found.",
      "",
      "Set GOOGLE_PLACES_API_KEY (Google Cloud → Places API (New)) in .env or the",
      "environment, then run this again:",
      "",
      "  GOOGLE_PLACES_API_KEY=... npm run reviews",
      "",
      "Nothing was written; the site keeps the reviews it already has.",
    ].join("\n"),
  );
  process.exit(1);
}

const FIELD_MASK = [
  "displayName",
  "rating",
  "userRatingCount",
  "regularOpeningHours",
  "reviews",
].join(",");

const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;

let place;
try {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Places API ${res.status}: ${body.slice(0, 300)}`);
  }
  place = await res.json();
} catch (err) {
  console.error(`Could not reach the Google listing: ${err.message}`);
  console.error(
    "Nothing was written; the site keeps the reviews it already has.",
  );
  process.exit(1);
}

const reviews = (place.reviews ?? [])
  .map((review) => ({
    author: review.authorAttribution?.displayName?.trim() || "Google user",
    rating: typeof review.rating === "number" ? review.rating : undefined,
    text: review.text?.text?.trim() || undefined,
    at: review.publishTime
      ? Date.parse(review.publishTime) || undefined
      : undefined,
  }))
  .filter((review) => review.text || review.rating)
  // Newest first, so the website leads with the latest review.
  .sort((a, b) => (b.at ?? 0) - (a.at ?? 0));

const snapshot = {
  placeId,
  listingName: place.displayName?.text?.trim() ?? undefined,
  syncedAt: new Date().toISOString(),
  rating: place.rating,
  reviewCount: place.userRatingCount,
  hours: place.regularOpeningHours?.weekdayDescriptions,
  reviews,
};

await writeFile(OUT_FILE, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");

console.log(
  `Synced ${reviews.length} review${reviews.length === 1 ? "" : "s"} · ` +
    `${snapshot.rating ?? "?"}★ from ${snapshot.reviewCount ?? "?"} ratings → ` +
    path.relative(ROOT, OUT_FILE),
);
if (reviews.length === 0) {
  console.warn(
    "The listing returned no reviews this time; the site will fall back to its saved snapshot.",
  );
}
