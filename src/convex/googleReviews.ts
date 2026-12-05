"use node";

import { action, internalAction, type ActionCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { BUSINESS, GOOGLE_PLACE_ID } from "../lib/site";

/** Refetch if the listing was last synced successfully within this window. */
const FRESH_MS = 60 * 60 * 1000;
/** Even after a failed attempt, wait this long before trying again. */
const RETRY_MS = 15 * 60 * 1000;

type SyncResult =
  | { ok: true; reviews: number }
  | { ok: false; reason: string };

/** Shape of the parts we use from the Places API (New) place details. */
type PlacesDetails = {
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
  reviews?: {
    authorAttribution?: { displayName?: string };
    rating?: number;
    text?: { text?: string };
    publishTime?: string;
  }[];
};

async function fetchPlaceDetails(apiKey: string, placeId: string): Promise<PlacesDetails> {
  const fieldMask = [
    "displayName",
    "rating",
    "userRatingCount",
    "regularOpeningHours",
    "reviews",
  ].join(",");

  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": fieldMask,
      },
    },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Places API responded ${res.status}: ${body.slice(0, 180)}`);
  }
  return (await res.json()) as PlacesDetails;
}

/**
 * Pulls the live Google Business Profile — rating, review count, review
 * texts and weekly opening hours — and caches it in the googleListing
 * singleton so the site renders instantly from Convex.
 *
 * Requires GOOGLE_PLACES_API_KEY (Google Cloud → Places API (New));
 * GOOGLE_PLACE_ID may be set to override the default place id.
 */
async function runSync(ctx: ActionCtx): Promise<SyncResult> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return { ok: false, reason: "GOOGLE_PLACES_API_KEY not set" };
  }

  const placeId = process.env.GOOGLE_PLACE_ID || GOOGLE_PLACE_ID;
  try {
    const place = await fetchPlaceDetails(apiKey, placeId);
    const reviews = (place.reviews ?? [])
      .map((r) => ({
        author: r.authorAttribution?.displayName?.trim() || "Google user",
        rating: typeof r.rating === "number" ? r.rating : undefined,
        text: r.text?.text?.trim() || undefined,
        at: r.publishTime ? Date.parse(r.publishTime) || undefined : undefined,
      }))
      .sort((a, b) => (b.at ?? 0) - (a.at ?? 0));

    await ctx.runMutation(internal.listing.upsert, {
      name: place.displayName?.text?.trim() || BUSINESS.listingName,
      rating: place.rating,
      reviewCount: place.userRatingCount,
      reviews,
      hours: place.regularOpeningHours?.weekdayDescriptions,
      updatedAt: Date.now(),
    });

    return { ok: true, reviews: reviews.length };
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : String(err) };
  }
}

/** Used by the every-6-hours cron as a backstop for the client sync. */
export const sync = internalAction({
  args: {},
  handler: async (ctx): Promise<SyncResult> => await runSync(ctx),
});

/**
 * Public, idempotent refresh: callable from the client when the cached
 * listing is older than an hour. A "last attempt" marker keeps
 * concurrent visitors from running more than one fetch per 15 minutes.
 */
export const maybeRefresh = action({
  args: {},
  handler: async (ctx): Promise<{ triggered: boolean; reason?: string }> => {
    const cached = await ctx.runQuery(internal.listing.getCached, {});
    const now = Date.now();

    if (cached?.updatedAt && now - cached.updatedAt < FRESH_MS) {
      return { triggered: false, reason: "fresh" };
    }
    if (cached?.syncAttemptedAt && now - cached.syncAttemptedAt < RETRY_MS) {
      return { triggered: false, reason: "throttled" };
    }

    await ctx.runMutation(internal.listing.markAttempted, { at: now });
    const result = await runSync(ctx);
    return { triggered: true, reason: result.ok ? "synced" : result.reason };
  },
});
