import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // do not remove
      image: v.optional(v.string()), // do not remove
      email: v.optional(v.string()), // do not remove
      emailVerificationTime: v.optional(v.number()), // do not remove
      isAnonymous: v.optional(v.boolean()), // do not remove

      role: v.optional(roleValidator), // do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // Daily moon-sign readings, refreshed once every 24h by a cron job
    // that fetches from a public horoscope feed.
    dailyMoonReadings: defineTable({
      sign: v.string(), // e.g. "aries"
      date: v.string(), // ISO date the reading is for, e.g. "2026-09-16"
      horoscope: v.string(),
      updatedAt: v.number(),
    }).index("by_sign", ["sign"]),

    // Cached Google Business Profile listing — rating, review count,
    // review texts and weekly hours, synced from the Places API by
    // googleReviews.sync.
    googleListing: defineTable({
      key: v.string(), // singleton, always "current"
      name: v.string(),
      rating: v.optional(v.number()),
      reviewCount: v.optional(v.number()),
      reviews: v.array(
        v.object({
          author: v.string(),
          rating: v.optional(v.number()),
          text: v.optional(v.string()),
          at: v.optional(v.number()), // publish time, epoch ms
        }),
      ),
      // Weekly opening hours from the listing, e.g. "Thursday: 11 AM–3 PM".
      hours: v.optional(v.array(v.string())),
      updatedAt: v.number(),
      // Throttle marker for the client-triggered sync (attempt, not success).
      syncAttemptedAt: v.optional(v.number()),
    }).index("by_key", ["key"]),

    // Consultation booking requests from the Book page.
    bookingRequests: defineTable({
      name: v.string(),
      dob: v.string(), // date of birth, yyyy-mm-dd
      tob: v.string(), // time of birth, HH:mm (24h)
      birthPlace: v.string(),
      service: v.string(), // service id from src/lib/site.ts
      phone: v.string(),
      notes: v.optional(v.string()),
      status: v.union(
        v.literal("new"),
        v.literal("contacted"),
        v.literal("scheduled"),
        v.literal("done"),
        v.literal("cancelled"),
      ),
      createdAt: v.number(),
    }).index("by_status", ["status"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
