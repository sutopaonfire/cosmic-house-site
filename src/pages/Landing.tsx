import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery, useMutation } from "convex/react";
import { motion } from "framer-motion";
import {
  Star,
  MapPin,
  Languages,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  MoonStar,
  Phone,
  Video,
  Loader2,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import Panchang from "@/components/Panchang";
import Reviews from "@/components/Reviews";
import {
  ASTROLOGER,
  HERO_PORTRAIT_SOURCES,
  ZODIAC_SIGNS,
  buildWhatsAppLink,
} from "@/lib/site";
import { cn } from "@/lib/utils";

/** Latin zodiac sign for a given month/day — used to highlight the visitor's sign. */
function signForDate(month: number, day: number): string {
  const boundaries = [
    [1, 20, "Capricorn", "Aquarius"],
    [2, 19, "Aquarius", "Pisces"],
    [3, 21, "Pisces", "Aries"],
    [4, 20, "Aries", "Taurus"],
    [5, 21, "Taurus", "Gemini"],
    [6, 21, "Gemini", "Cancer"],
    [7, 23, "Cancer", "Leo"],
    [8, 23, "Leo", "Virgo"],
    [9, 23, "Virgo", "Libra"],
    [10, 23, "Libra", "Scorpio"],
    [11, 22, "Scorpio", "Sagittarius"],
    [12, 22, "Sagittarius", "Capricorn"],
  ] as const;
  for (const [m, d, ifBefore, from] of boundaries) {
    if (month < m || (month === m && day < d)) return ifBefore;
  }
  return "Capricorn";
}

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

function Stars({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {Array.from({ length: 40 }).map((_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const rnd = seed / 233280;
        const left = `${(rnd * 100).toFixed(2)}%`;
        const top = `${((rnd * 7919) % 100).toFixed(2)}%`;
        const size = rnd > 0.85 ? 2.5 : 1.5;
        const delay = (rnd * 4).toFixed(2);
        return (
          <span
            key={i}
            className="star-twinkle absolute rounded-full bg-astrology-cream"
            style={{
              left,
              top,
              width: size,
              height: size,
              opacity: 0.4,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
    </div>
  );
}

function DailyReadings() {
  const readings = useQuery(api.horoscopes.getDailyReadings, {});
  const maybeRefresh = useMutation(api.horoscopes.maybeRefresh);
  const [selected, setSelected] = useState<string | null>(null);
  const [refreshAttempted, setRefreshAttempted] = useState(false);

  useEffect(() => {
    if (!refreshAttempted) {
      setRefreshAttempted(true);
      void maybeRefresh({});
    }
  }, [refreshAttempted, maybeRefresh]);

  const today = new Date();
  const visitorSign = signForDate(today.getMonth() + 1, today.getDate());

  const bySign = useMemo(() => {
    const map = new Map<
      string,
      { date: string; horoscope: string; updatedAt: number }
    >();
    for (const r of readings ?? []) map.set(r.sign, r);
    return map;
  }, [readings]);

  const readingDate =
    bySign.get("aries")?.date ?? today.toISOString().slice(0, 10);
  const dateLabel = new Date(readingDate + "T00:00:00").toLocaleDateString(
    "en-IN",
    { weekday: "long", day: "numeric", month: "long", year: "numeric" },
  );

  const active = selected ?? visitorSign;
  const activeSign = ZODIAC_SIGNS.find((s) => s.name === active);
  const activeReading = bySign.get(active.toLowerCase());

  return (
    <section id="daily-reading" className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center">
          <p className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase">
            Today under the Moon
          </p>
          <h2 className="mt-3 font-serif text-3xl text-astrology-cream sm:text-4xl">
            Your daily moon-sign reading
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-astrology-cream/60">
            Refreshed every 24 hours from the live sky — {dateLabel}. Choose
            your moon sign (rashi) below.
          </p>
        </motion.div>

        <motion.div {...fadeUp} className="mt-10">
          <div className="flex flex-wrap justify-center gap-2">
            {ZODIAC_SIGNS.map((sign) => {
              const isActive = sign.name === active;
              const isVisitor = sign.name === visitorSign;
              return (
                <button
                  key={sign.name}
                  onClick={() => setSelected(sign.name)}
                  className={cn(
                    "group relative flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all",
                    isActive
                      ? "border-astrology-gold/60 bg-astrology-gold/15 text-astrology-gold shadow-[0_0_18px_-4px_var(--astrology-gold)]"
                      : "border-astrology-gold/15 bg-astrology-gold/5 text-astrology-cream/70 hover:border-astrology-gold/35 hover:text-astrology-cream",
                  )}
                >
                  <span className="text-base">{sign.symbol}</span>
                  <span>{sign.name}</span>
                  {isVisitor && (
                    <span
                      className="size-1.5 rounded-full bg-astrology-gold"
                      title="Your sun sign"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div {...fadeUp} className="mt-8">
          <div className="relative mx-auto max-w-3xl overflow-hidden rounded-3xl border border-astrology-gold/25 bg-gradient-to-b from-[#1d1440] to-[#160e33] p-8 sm:p-10">
            <Stars />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-full border border-astrology-gold/40 bg-astrology-gold/10 text-3xl text-astrology-gold">
                  {activeSign?.symbol}
                </div>
                <div>
                  <h3 className="font-serif text-2xl text-astrology-cream">
                    {activeSign?.name}
                    <span className="ml-3 align-middle text-xs font-sans tracking-[0.2em] text-astrology-cream/50 uppercase">
                      {activeSign?.dateRange}
                    </span>
                  </h3>
                  {activeSign?.name === visitorSign && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-astrology-gold/80">
                      <Sparkles className="size-3" /> This is your sun sign
                      today
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 min-h-28">
                {activeReading ? (
                  <p className="font-serif text-lg leading-relaxed text-astrology-cream/90">
                    “{activeReading.horoscope}”
                  </p>
                ) : (
                  <p className="flex items-center gap-3 py-6 text-sm text-astrology-cream/55">
                    <Loader2 className="size-4 animate-spin text-astrology-gold" />
                    Consulting today&apos;s sky for {activeSign?.name}…
                  </p>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-astrology-gold/15 pt-6">
                <p className="flex items-center gap-2 text-xs text-astrology-cream/50">
                  <MoonStar className="size-3.5 text-astrology-gold/70" />
                  Live feed · refreshed once every 24 hours
                </p>
                <Button
                  asChild
                  className="rounded-full bg-astrology-gold font-medium text-astrology-night hover:bg-astrology-gold/90"
                >
                  <Link to="/book">Ask about your chart</Link>
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function Landing() {
  // Portrait for the hero hub and the bio card: the photo straight from its
  // public link, then the local copy, then the photo published on the site,
  // and finally the original ॐ / सुतपा.
  const [portraitSrc, setPortraitSrc] = useState<string | null>(
    HERO_PORTRAIT_SOURCES[0],
  );
  /** Walk down the source list when an image fails to load, then give up. */
  const advancePortrait = () =>
    setPortraitSrc((src) => {
      const i = HERO_PORTRAIT_SOURCES.indexOf(src ?? "");
      return HERO_PORTRAIT_SOURCES[i + 1] ?? null;
    });

  const waHero = buildWhatsAppLink(
    "Namaste Sutapa ji, I would like to book a consultation at Cosmic House.",
  );

  return (
    <div className="min-h-screen bg-astrology-night text-astrology-cream">
      <SiteHeader />

      {/* ————— Hero ————— */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(196,154,58,0.16),transparent_55%)]"
        />
        <Stars />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <a
              href="#reviews"
              className="inline-flex items-center gap-2 rounded-full border border-astrology-gold/30 bg-astrology-gold/10 px-4 py-1.5 text-xs text-astrology-gold transition-colors hover:border-astrology-gold/60 hover:bg-astrology-gold/15"
            >
              <Star className="size-3.5 fill-astrology-gold" />
              Rated 5.0 on Google · 18 reviews
            </a>

            <h1 className="mt-6 font-serif text-4xl leading-tight text-astrology-cream sm:text-5xl lg:text-[3.4rem]">
              Your chart already holds the answer.
              <span className="mt-2 block text-astrology-gold italic">
                Let us read it together.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-astrology-cream/70">
              Vedic astrology readings by Sutapa Das — for marriage, career,
              business and the questions you have carried for years. Every
              consultation is one to one, calm, and grounded in your own birth
              chart.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-astrology-gold px-7 font-medium text-astrology-night shadow-[0_0_30px_-8px_var(--astrology-gold)] hover:bg-astrology-gold/90"
              >
                <Link to="/book">Book a consultation</Link>
              </Button>
              <a
                href="#daily-reading"
                className="rounded-full border border-astrology-gold/30 px-6 py-3 text-sm text-astrology-cream/80 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
              >
                Today&apos;s moon reading
                <ChevronDown className="ml-1 inline size-4" />
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-astrology-cream/55">
              <li className="flex items-center gap-1.5">
                <Video className="size-3.5 text-astrology-gold/70" /> In person,
                phone or video
              </li>
              <li className="flex items-center gap-1.5">
                <Languages className="size-3.5 text-astrology-gold/70" />{" "}
                Bengali, Hindi &amp; English
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-astrology-gold/70" />{" "}
                Everything stays private
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
            className="relative mx-auto hidden w-full max-w-sm lg:block"
          >
            <div
              className="planetary-halo absolute -inset-8 rounded-full"
              aria-hidden
            />
            {/* zodiac wheel */}
            <div className="zodiac-wheel relative aspect-square">
              <div className="absolute inset-[18%] rounded-full border border-astrology-gold/25" />
              <div className="absolute inset-[36%] rounded-full border border-astrology-gold/15" />
              {ZODIAC_SIGNS.map((sign, i) => {
                const angle = (i / ZODIAC_SIGNS.length) * 360 - 90;
                const radius = 42; // percent of container
                const x = 50 + radius * Math.cos((angle * Math.PI) / 180);
                const y = 50 + radius * Math.sin((angle * Math.PI) / 180);
                return (
                  <span
                    key={sign.name}
                    title={sign.name}
                    className="absolute text-xl text-astrology-gold/70 transition-transform duration-500 hover:scale-125 hover:text-astrology-gold"
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    {sign.symbol}
                  </span>
                );
              })}
            </div>

            {/* Portrait in the hub — outside the spinning wheel, so the face
                stays upright while the zodiac signs keep revolving. */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {portraitSrc ? (
                <div className="relative aspect-square w-[64%] overflow-hidden rounded-full border-2 border-astrology-gold/50 shadow-[0_0_45px_-12px_var(--astrology-gold)]">
                  <img
                    key={portraitSrc}
                    src={portraitSrc}
                    alt="Sutapa Das of Cosmic House"
                    onError={advancePortrait}
                    className="h-full w-full object-cover object-[center_28%]"
                  />
                </div>
              ) : (
                <span className="text-7xl text-astrology-gold/90">ॐ</span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ————— Panchang almanac ————— */}
      <Panchang />

      {/* ————— The astrologer (bio) ————— */}
      <section className="relative py-20 sm:py-24">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp}>
            <p className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase">
              The astrologer
            </p>
            <h2 className="mt-3 max-w-2xl font-serif text-3xl text-astrology-cream sm:text-4xl">
              A chart does not decide your life. It tells you where the door is,
              and when it opens.
            </h2>
          </motion.div>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:gap-16">
            <motion.div
              {...fadeUp}
              className="space-y-5 text-base leading-relaxed text-astrology-cream/75"
            >
              <p>
                I learnt Jyotish at home, under my father, who has practised
                astrology for over forty-five years. Through all my learning
                years he worked every chart by hand before it reached me — the
                charts and the remedies I know today come from studying them
                beside him. I hold a bachelor&apos;s degree, a master&apos;s
                degree and a Ph.D. in Vedic Astrology, and I read the way he
                taught me — slowly, and out loud with the person sitting in
                front of me.
              </p>
              <p>
                Most people come to me at a turning point: a marriage being
                considered, a business that will not settle, a child&apos;s
                education, a health worry nobody can name. We look at your birth
                chart together, we find what is actually happening in your
                dasha, and you leave with something you can act on this month —
                not a vague prediction about next year.
              </p>
              <ul className="grid gap-3 pt-2 sm:grid-cols-2">
                {ASTROLOGER.credentials.map((c) => (
                  <li
                    key={c}
                    className="flex items-start gap-2.5 rounded-xl border border-astrology-gold/15 bg-astrology-gold/5 px-4 py-3 text-sm text-astrology-cream/80"
                  >
                    <Star className="mt-0.5 size-3.5 shrink-0 fill-astrology-gold/60 text-astrology-gold/60" />
                    {c}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div {...fadeUp}>
              <div className="relative overflow-hidden rounded-3xl border border-astrology-gold/25">
                <div className="relative aspect-[4/5] w-full bg-gradient-to-b from-[#241845] to-[#160e33]">
                  {portraitSrc ? (
                    <img
                      key={`bio-${portraitSrc}`}
                      src={portraitSrc}
                      alt="Sutapa Das, astrologer at Cosmic House"
                      onError={advancePortrait}
                      className="absolute inset-0 h-full w-full object-cover object-[center_22%]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="font-serif text-6xl text-astrology-gold">
                        सुतपा
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120b26] via-[#120b26]/85 to-transparent px-6 pt-16 pb-6 text-center">
                    <p className="font-serif text-2xl text-astrology-cream">
                      Sutapa Das
                    </p>
                    <p className="mt-1 text-xs tracking-[0.25em] text-astrology-gold/80 uppercase">
                      Jyotish Kanya
                    </p>
                    <p className="mt-3 flex items-center justify-center gap-2 text-sm text-astrology-cream/60">
                      <MapPin className="size-4 text-astrology-gold/70" />
                      Cosmic House · Kolkata
                    </p>
                    <p className="mt-1 text-sm text-astrology-cream/60">
                      Ph.D. in Vedic Astrology · Parashari &amp; KP
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ————— Daily readings ————— */}
      <DailyReadings />

      {/* ————— Google reviews, chamber address & timings ————— */}
      <Reviews />

      {/* ————— CTA ————— */}
      <section className="relative py-16">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
          <motion.div
            {...fadeUp}
            className="relative overflow-hidden rounded-3xl border border-astrology-gold/25 bg-gradient-to-br from-[#1d1440] to-[#160e33] p-10 text-center sm:p-14"
          >
            <Stars />
            <div className="relative">
              <span className="text-3xl text-astrology-gold">✶</span>
              <h2 className="mt-4 font-serif text-3xl text-astrology-cream sm:text-4xl">
                The sky is patient. Your questions need not be.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-astrology-cream/65">
                Share your birth details and Sutapa ji will come back within a
                working day with a confirmed time — at the chamber, or over
                phone or video.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Button
                  asChild
                  size="lg"
                  className="rounded-full bg-astrology-gold px-7 font-medium text-astrology-night hover:bg-astrology-gold/90"
                >
                  <Link to="/book">
                    <Phone className="size-4" /> Book your consultation
                  </Link>
                </Button>
                <a
                  href={waHero}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-astrology-gold/35 px-6 py-3 text-sm text-astrology-gold transition-colors hover:bg-astrology-gold/10"
                >
                  WhatsApp us directly
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
