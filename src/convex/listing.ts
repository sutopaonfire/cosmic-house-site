import { v } from "convex/values";
import { internalMutation, internalQuery, query } from "./_generated/server";

const reviewValidator = v.object({
  author: v.string(),
  rating: v.optional(v.number()),
  text: v.optional(v.string()),
  at: v.optional(v.number()),
});

/** Cached Google Business Profile listing (singleton doc), or null. */
export const getCached = internalQuery(async (ctx) => {
  return await ctx.db
    .query("googleListing")
    .withIndex("by_key", (q) => q.eq("key", "current"))
    .unique();
});

/** Public: what the Reviews carousel renders. */
export const getListing = query(async (ctx) => {
  return await ctx.db
    .query("googleListing")
    .withIndex("by_key", (q) => q.eq("key", "current"))
    .unique();
});

/** Called by the googleReviews action after a successful Places API fetch. */
export const upsert = internalMutation({
  args: {
    name: v.string(),
    rating: v.optional(v.number()),
    reviewCount: v.optional(v.number()),
    reviews: v.array(reviewValidator),
    hours: v.optional(v.array(v.string())),
    updatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("googleListing")
      .withIndex("by_key", (q) => q.eq("key", "current"))
      .unique();
    if (existing) {
      await ctx.db.replace(existing._id, {
        key: "current",
        ...args,
        syncAttemptedAt: existing.syncAttemptedAt,
      });
    } else {
      await ctx.db.insert("googleListing", { key: "current", ...args });
    }
  },
});

/**
 * Records a sync attempt (whether or not it succeeds) so concurrent
 * visitors cannot hammer the upstream Places API between successes.
 */
export const markAttempted = internalMutation({
  args: { at: v.number() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("googleListing")
      .withIndex("by_key", (q) => q.eq("key", "current"))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { syncAttemptedAt: args.at });
    } else {
      await ctx.db.insert("googleListing", {
        key: "current",
        name: "Cosmic House - Astrologer Sutapa Das (Jyotish Kanya)",
        reviews: [],
        updatedAt: 0,
        syncAttemptedAt: args.at,
      });
    }
  },
});
