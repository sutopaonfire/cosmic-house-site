import {
  action,
  internalAction,
  internalMutation,
  mutation,
  query,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { ZODIAC_SIGNS } from "../lib/site";

const FALLBACK_READINGS: Record<string, string> = {
  aries:
    "The Moon in a fire sign today gives your natural courage a gentle sharpening. Start the one task you have been postponing — momentum will carry you. Evening favours a quiet word with someone you trust.",
  taurus:
    "A steady Moon sits with your ruler Venus today. Money questions asked now find calmer answers than the ones you rehearsed. Comfort lies in familiar food and an unhurried evening.",
  gemini:
    "Mercury lends your words an unusual softness today. What felt like a disagreement yesterday can dissolve with one honest sentence. Read something long before you sleep.",
  cancer:
    "The Moon, your ruler, moves through your own waters today — feelings sit close to the surface. Let them. A small act of care for an elder steadies the whole day.",
  leo:
    "Today the Moon lights your fifth house of creativity and children. Lead quietly rather than loudly; the room follows all the same. A delayed recognition finds its way to you.",
  virgo:
    "An earthy Moon trines your Mercury today — details behave themselves, and paperwork goes faster than you fear. Say yes to the walk you keep declining.",
  libra:
    "The Moon asks your scales to weigh one true thing this morning and set the rest aside. Partnership matters brighten after sunset. Choose beauty somewhere small.",
  scorpio:
    "The co-ruled Moon dives deep today. What surfaces has been waiting a long time — meet it with curiosity rather than defence. Water helps; so does silence.",
  sagittarius:
    "The Moon in your fire tonight lifts your gaze past the fence. A journey planned now, even a small one, gathers good company. Teachers appear where you look up.",
  capricorn:
    "Slow Saturn rewards the patient stroke today. One more brick in the wall you are building — that is all the sky asks. Family gossip is best left unread.",
  aquarius:
    "The Moon hums through your eleventh house of friendships. An old companion returns with a plan worth hearing. Give your ideas air before you judge them.",
  pisces:
    "Your ruler Jupiter expands a quiet intuition into something workable today. Dreams carry a message worth writing down. Rest is not retreat; it is preparation.",
};

function isValidDate(d: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(d);
}

async function fetchReadingForSign(sign: string): Promise<{ date: string; horoscope: string } | null> {
  // Primary feed — free, no key required.
  try {
    const res = await fetch(
      `https://horoscope-app-api.vercel.app/api/v1/get-horoscope/daily?sign=${sign}`,
    );
    if (res.ok) {
      const json = (await res.json()) as {
        data?: { date?: string; horoscope?: string };
      };
      const data = json?.data;
      const date = data?.date;
      const text = data?.horoscope;
      if (text && date && isValidDate(date)) {
        return { date, horoscope: text };
      }
    }
  } catch {
    // fall through to the next source
  }

  // Secondary feed — free, no key required.
  try {
    const res = await fetch(`https://ohmanda.com/api/horoscope/${sign}`);
    if (res.ok) {
      const json = (await res.json()) as {
        date?: string;
        horoscope?: string;
      };
      const date = json?.date;
      const text = json?.horoscope;
      if (text && date && isValidDate(date)) {
        return { date, horoscope: text };
      }
    }
  } catch {
    // fall through to fallback
  }

  return null;
}

export const refreshDailyReadings = internalAction({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().slice(0, 10);
    const now = Date.now();
    let fetched = 0;

    for (const { name } of ZODIAC_SIGNS) {
      const sign = name.toLowerCase();
      const reading = await fetchReadingForSign(sign);
      const horoscope =
        reading?.horoscope ??
        FALLBACK_READINGS[sign] ??
        "The Moon is quiet in your sky today. Sit with a calm mind and let the day unfold.";

      await ctx.runMutation(internal.horoscopes.upsertReading, {
        sign,
        date: reading?.date ?? today,
        horoscope,
        updatedAt: now,
      });

      if (reading) fetched += 1;
    }

    return { fetched, total: ZODIAC_SIGNS.length };
  },
});

export const upsertReading = internalMutation({
  args: {
    sign: v.string(),
    date: v.string(),
    horoscope: v.string(),
    updatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("dailyMoonReadings")
      .withIndex("by_sign", (q) => q.eq("sign", args.sign))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        date: args.date,
        horoscope: args.horoscope,
        updatedAt: args.updatedAt,
      });
    } else {
      await ctx.db.insert("dailyMoonReadings", args);
    }
  },
});

export const getDailyReadings = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("dailyMoonReadings").collect();
  },
});

export const getReadingForSign = query({
  args: { sign: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("dailyMoonReadings")
      .withIndex("by_sign", (q) => q.eq("sign", args.sign))
      .unique();
  },
});

/**
 * Public, idempotent refresh: callable from the client when the stored
 * readings are missing or older than 24h. Rate-limited by a global
 * "last refresh attempt" marker row so concurrent visitors cannot spam
 * the upstream feed — only one client fetch actually runs per window.
 */
export const maybeRefresh = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const WINDOW_MS = 6 * 60 * 60 * 1000; // at most one fetch per 6h

    const existing = await ctx.db.query("dailyMoonReadings").collect();
    const anyStaleOrMissing =
      existing.length < 12 ||
      existing.some((r) => r.updatedAt < now - 24 * 60 * 60 * 1000);

    if (!anyStaleOrMissing) return { triggered: false as const };

    const newest = existing.reduce(
      (acc, r) => Math.max(acc, r.updatedAt),
      0,
    );
    if (newest > now - WINDOW_MS) return { triggered: false as const };

    // Reserve the window immediately to keep concurrent visitors out.
    for (const r of existing) {
      if (r.updatedAt === newest) {
        await ctx.db.patch(r._id, { updatedAt: now });
        break;
      }
    }

    await ctx.scheduler.runAfter(0, internal.horoscopes.refreshDailyReadings, {});
    return { triggered: true as const };
  },
});
