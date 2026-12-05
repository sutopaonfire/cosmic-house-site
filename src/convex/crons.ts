import { cronJobs } from "convex/server";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Fetch fresh daily readings once every 24 hours (05:00 UTC = 10:30 IST,
// after the feed rolls over to a new date).
crons.cron(
  "daily moon readings refresh",
  "0 5 * * *",
  internal.horoscopes.refreshDailyReadings,
  {},
);

// Keep the cached Google listing (rating, reviews, opening hours) fresh
// even when nobody visits the site. No-op without GOOGLE_PLACES_API_KEY.
crons.cron(
  "google listing sync",
  "23 */6 * * *",
  internal.googleReviews.sync,
  {},
);

export default crons;
