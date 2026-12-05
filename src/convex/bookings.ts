import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const createBooking = mutation({
  args: {
    name: v.string(),
    dob: v.string(),
    tob: v.string(),
    birthPlace: v.string(),
    service: v.string(),
    phone: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("bookingRequests", {
      ...args,
      status: "new",
      createdAt: Date.now(),
    });
    return id;
  },
});

export const listBookings = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("bookingRequests").order("desc").collect();
  },
});
