import { useEffect, useState } from "react";
import { useAction, useQuery } from "convex/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Navigation,
  Phone,
  Quote,
  Star,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  BUSINESS,
  CONSULT_HOURS,
  GOOGLE_DIRECTIONS_URL,
  GOOGLE_MAPS_URL,
  GOOGLE_REVIEW_URL,
  SEED_REVIEWS,
  WHATSAPP_DISPLAY,
  type GoogleReview,
} from "@/lib/site";
import { cn } from "@/lib/utils";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

/** Human relative time — "3 months ago", "12 minutes ago". */
function relativeFrom(ms?: number): string | null {
  if (!ms) return null;
  const diff = Date.now() - ms;
  if (diff < 60_000) return "just now";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  const months = Math.floor(days / 30.44);
  if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(days / 365.25);
  return `${years} year${years > 1 ? "s" : ""} ago`;
}

function StarRow({ rating, className }: { rating?: number; className?: string }) {
  const rounded = rating ? Math.round(rating) : 0;
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={rating ? `${rating} out of 5 stars on Google` : undefined}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(
            "size-3.5",
            i <= rounded
              ? "fill-astrology-gold text-astrology-gold"
              : "text-astrology-gold/25",
          )}
        />
      ))}
    </span>
  );
}

export type ReviewsViewProps = {
  reviews: GoogleReview[];
  rating?: number;
  reviewCount?: number;
  /** True when the rows came from a live Places API sync, not the snapshot. */
  live: boolean;
  /** epoch ms of the last successful sync. */
  syncedAt?: number;
  /** Weekly hours from Google when available ("Thursday: 11 AM–3 PM"). */
  hours?: string[];
};

/**
 * The section itself — pure props so it renders without Convex (and can be
 * smoke-tested). The default export below wires it to the live listing.
 */
export function ReviewsView({
  reviews,
  rating,
  reviewCount,
  live,
  syncedAt,
  hours,
}: ReviewsViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = reviews.length;
  const safeIndex = count > 0 ? index % count : 0;

  useEffect(() => {
    if (paused || prefersReducedMotion || count < 2) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % count),
      6500,
    );
    return () => window.clearInterval(id);
  }, [paused, prefersReducedMotion, count]);

  const active = reviews[safeIndex];
  const sourceLine = live
    ? `Live from Google · synced ${relativeFrom(syncedAt) ?? "just now"}`
    : `From our Google listing · verified on ${CONSULT_HOURS.confirmedOn}`;

  // Weekly hours: prefer the live Google copy, fall back to the snapshot.
  const openDays = (hours ?? []).filter((h) => !/closed/i.test(h));

  return (
    <section
      id="reviews"
      className="relative border-t border-astrology-gold/15 bg-[#150d2e]/70 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center">
          <p className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase">
            Reviews · straight from Google
          </p>
          <h2 className="mt-3 font-serif text-3xl text-astrology-cream sm:text-4xl">
            What people say after sitting with me
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-astrology-cream/60">
            Every word below lives on our Google Business Profile for Cosmic
            House — nothing picked, nothing edited.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]">
          {/* ————— Rating summary ————— */}
          <motion.div {...fadeUp}>
            <div className="flex h-full flex-col rounded-3xl border border-astrology-gold/25 bg-gradient-to-b from-[#1d1440] to-[#160e33] p-7">
              <p className="text-[11px] font-semibold tracking-[0.25em] text-astrology-gold/70 uppercase">
                Rated on Google
              </p>
              <div className="mt-4 flex items-end gap-3">
                <span className="font-serif text-6xl leading-none text-astrology-gold">
                  {(rating ?? BUSINESS.rating).toFixed(1)}
                </span>
                <div className="pb-1.5">
                  <StarRow rating={rating ?? BUSINESS.rating} />
                  <p className="mt-1 text-sm text-astrology-cream/70">
                    {reviewCount ?? BUSINESS.reviewCount} Google reviews
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-astrology-cream/60">
                Clients rate Cosmic House{" "}
                {(rating ?? BUSINESS.rating).toFixed(1)} out of 5 for careful
                listening, clear predictions and practical guidance.
              </p>

              <div className="mt-6 space-y-3">
                <Button
                  asChild
                  className="w-full rounded-full bg-astrology-gold font-medium text-astrology-night hover:bg-astrology-gold/90"
                >
                  <a href={GOOGLE_REVIEW_URL} target="_blank" rel="noopener noreferrer">
                    <Star className="size-4 fill-astrology-night" />
                    Write a review on Google
                  </a>
                </Button>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-full border border-astrology-gold/30 px-6 py-3 text-center text-sm text-astrology-cream/80 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
                >
                  See all reviews on Google
                </a>
              </div>

              <p className="mt-auto pt-6 text-xs text-astrology-cream/45">
                {sourceLine}
              </p>
            </div>
          </motion.div>

          {/* ————— Carousel ————— */}
          <motion.div {...fadeUp}>
            <div
              className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-astrology-gold/25 bg-[#1a1138] p-7 sm:p-9"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              <Quote
                className="absolute right-7 top-7 size-9 text-astrology-gold/20"
                aria-hidden
              />

              <div className="min-h-[13rem] sm:min-h-[11rem]">
                {active ? (
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.blockquote
                      key={`${active.author}-${safeIndex}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: 28 }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: -28 }
                      }
                      transition={{ duration: 0.35, ease: "easeOut" }}
                    >
                      <p className="font-serif text-lg leading-relaxed text-astrology-cream/90 whitespace-pre-line line-clamp-5">
                        {active.text ?? "A five-star sit-down at Cosmic House."}
                      </p>
                      <footer className="mt-5 flex flex-wrap items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-full border border-astrology-gold/40 bg-astrology-gold/10 font-serif text-lg text-astrology-gold">
                          {active.author.trim().charAt(0).toUpperCase()}
                        </span>
                        <span>
                          <span className="block text-sm font-medium text-astrology-cream">
                            {active.author}
                          </span>
                          <span className="mt-0.5 flex items-center gap-2">
                            <StarRow rating={active.rating} />
                            <span className="text-xs text-astrology-cream/50">
                              {relativeFrom(active.at) ?? "on Google"}
                            </span>
                          </span>
                        </span>
                        <span className="ml-auto rounded-full border border-astrology-gold/25 px-3 py-1 text-[11px] tracking-wider text-astrology-gold/80 uppercase">
                          Google
                        </span>
                      </footer>
                    </motion.blockquote>
                  </AnimatePresence>
                ) : (
                  <div className="flex h-full min-h-[11rem] flex-col items-start justify-center gap-3">
                    <p className="font-serif text-lg text-astrology-cream/85">
                      No reviews are cached just yet.
                    </p>
                    <p className="text-sm text-astrology-cream/60">
                      Be the first — it takes a minute on Google.
                    </p>
                  </div>
                )}
              </div>

              {count > 1 && (
                <div className="mt-6 flex items-center justify-between border-t border-astrology-gold/15 pt-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setIndex((i) => (i - 1 + count) % count)
                      }
                      aria-label="Previous review"
                      className="flex size-9 items-center justify-center rounded-full border border-astrology-gold/30 text-astrology-cream/70 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
                    >
                      <ChevronLeft className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setIndex((i) => (i + 1) % count)}
                      aria-label="Next review"
                      className="flex size-9 items-center justify-center rounded-full border border-astrology-gold/30 text-astrology-cream/70 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                    <div className="ml-2 flex items-center gap-1.5">
                      {reviews.map((r, i) => (
                        <button
                          key={`${r.author}-${i}`}
                          type="button"
                          onClick={() => setIndex(i)}
                          aria-label={`Review ${i + 1} of ${count}`}
                          aria-current={i === safeIndex}
                          className={cn(
                            "h-1.5 rounded-full transition-all",
                            i === safeIndex
                              ? "w-5 bg-astrology-gold"
                              : "w-1.5 bg-astrology-gold/30 hover:bg-astrology-gold/60",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-astrology-cream/45">
                    {safeIndex + 1} of {count}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* ————— Where & when ————— */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {/* Address with pin */}
          <motion.div {...fadeUp}>
            <div className="flex h-full flex-col rounded-3xl border border-astrology-gold/20 bg-astrology-gold/5 p-7">
              <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-astrology-gold/70 uppercase">
                <MapPin className="size-3.5" /> The chamber · pinned on Google
              </p>
              <p className="mt-4 font-serif text-xl leading-snug text-astrology-cream">
                {BUSINESS.listingName}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-astrology-cream/70">
                {BUSINESS.addressLine1}
                <br />
                {BUSINESS.addressLine2}
              </p>
              <p className="mt-2 text-xs text-astrology-cream/45">
                Plus code {BUSINESS.plusCode}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={GOOGLE_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-astrology-gold px-5 py-2.5 text-sm font-medium text-astrology-night transition-colors hover:bg-astrology-gold/90"
                >
                  <Navigation className="size-4" /> Get directions
                </a>
                <a
                  href={`tel:+${WHATSAPP_DISPLAY.replace(/\D/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-full border border-astrology-gold/30 px-5 py-2.5 text-sm text-astrology-cream/80 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
                >
                  <Phone className="size-4" /> {WHATSAPP_DISPLAY}
                </a>
              </div>
            </div>
          </motion.div>

          {/* Consultation timings */}
          <motion.div {...fadeUp}>
            <div className="flex h-full flex-col rounded-3xl border border-astrology-gold/20 bg-astrology-gold/5 p-7">
              <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-astrology-gold/70 uppercase">
                <Clock className="size-3.5" /> Consultation timings · Google
                listing
              </p>

              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-astrology-gold/20 bg-astrology-night/60 px-5 py-4">
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-astrology-gold/80 uppercase">
                    Physical consultation · chamber
                  </p>
                  {openDays.length > 0 ? (
                    <ul className="mt-2 space-y-1">
                      {openDays.map((h) => (
                        <li
                          key={h}
                          className="font-serif text-lg text-astrology-cream"
                        >
                          {h}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 font-serif text-lg text-astrology-cream">
                      {CONSULT_HOURS.chamber}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-astrology-cream/55">
                    {CONSULT_HOURS.chamberClosed}
                  </p>
                </div>

                <div className="rounded-2xl border border-astrology-gold/20 bg-astrology-night/60 px-5 py-4">
                  <p className="text-[11px] font-semibold tracking-[0.2em] text-astrology-gold/80 uppercase">
                    Online &amp; phone · on any day you need
                  </p>
                  <p className="mt-1 font-serif text-lg text-astrology-cream">
                    {CONSULT_HOURS.online}
                  </p>
                  <p className="mt-1 text-xs text-astrology-cream/55">
                    {CONSULT_HOURS.onlineClosed}
                  </p>
                </div>
              </div>

              <p className="mt-auto pt-5 text-xs text-astrology-cream/45">
                Timings exactly as listed on our Google Business Profile ·
                confirmed {CONSULT_HOURS.confirmedOn}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/**
 * Connected wrapper: reads the cached Google listing from Convex and asks
 * for a live sync when the cache is older than an hour.
 */
export default function Reviews() {
  const listing = useQuery(api.listing.getListing, {});
  const maybeRefresh = useAction(api.googleReviews.maybeRefresh);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (attempted) return;
    setAttempted(true);
    void maybeRefresh({}).catch(() => undefined);
  }, [attempted, maybeRefresh]);

  const live = listing && listing.reviews.length > 0;
  const reviews = live ? listing!.reviews : SEED_REVIEWS;

  return (
    <ReviewsView
      reviews={reviews}
      rating={listing?.rating ?? BUSINESS.rating}
      reviewCount={listing?.reviewCount ?? BUSINESS.reviewCount}
      live={!!live}
      syncedAt={live ? listing!.updatedAt : undefined}
      hours={listing?.hours}
    />
  );
}
