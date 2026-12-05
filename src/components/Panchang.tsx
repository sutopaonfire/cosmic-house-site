import { useEffect, useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Hourglass,
  Moon,
  MoonStar,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";
import {
  computePanchang,
  formatIST,
  moonRashi,
  PANCHANG_PLACE,
  skyTimings,
  upcomingMoonDays,
  type MoonDay,
  type PanchangDay,
} from "@/lib/panchang";
import { cn } from "@/lib/utils";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

/**
 * The moon's disc, drawn from the Sun–Moon elongation: a lit limb plus an
 * elliptical terminator, so the shape is the real phase for that instant.
 */
function MoonGlyph({
  elongation,
  waxing,
  size,
  label,
}: {
  elongation: number;
  waxing: boolean;
  size: number;
  label?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const R = 46;
  const rad = (((elongation % 360) + 360) % 360) * (Math.PI / 180);
  const illum = (1 - Math.cos(rad)) / 2;
  const rx = Math.abs(Math.cos(rad)) * R;
  const gibbous = illum >= 0.5;
  // Outer arc traces the lit limb (right when waxing, left when waning);
  // the terminator arc bends away from the limb for a crescent, past the
  // centre for a gibbous.
  const outerSweep = waxing ? 1 : 0;
  const innerSweep = waxing ? (gibbous ? 1 : 0) : (gibbous ? 0 : 1);
  const litPath = `M48,2 A${R},${R} 0 0,${outerSweep} 48,94 A${rx.toFixed(3)},${R} 0 0,${innerSweep} 48,2 Z`;

  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      className="shrink-0"
      role="img"
      aria-label={label ?? "Moon phase"}
    >
      <defs>
        <clipPath id={`lit-${uid}`}>
          <path d={litPath} />
        </clipPath>
        <radialGradient id={`glow-${uid}`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#f9f0d8" />
          <stop offset="100%" stopColor="#d8bf86" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r={R} fill="#100a30" />
      <path d={litPath} fill={`url(#glow-${uid})`} />
      <g clipPath={`url(#lit-${uid})`} fill="rgba(120,94,44,0.28)">
        <circle cx="38" cy="35" r="7" />
        <circle cx="58" cy="54" r="9" />
        <circle cx="44" cy="67" r="5" />
        <circle cx="63" cy="31" r="4" />
        <circle cx="34" cy="55" r="4" />
      </g>
      <circle
        cx="48"
        cy="48"
        r={R}
        fill="none"
        stroke="rgba(196,154,58,0.45)"
        strokeWidth="1.25"
      />
    </svg>
  );
}

function PanchangRow({
  Icon,
  label,
  value,
  note,
  detail,
}: {
  Icon: LucideIcon;
  label: string;
  value: string;
  /** Second line under the value — highlighted gold for key facts. */
  note?: string;
  /** Right-hand detail — highlighted gold for key facts. */
  detail?: string;
}) {
  return (
    <div className="flex items-center gap-4 py-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-astrology-gold/30 bg-astrology-gold/10 text-astrology-gold">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold tracking-[0.25em] text-astrology-gold/70 uppercase">
          {label}
        </p>
        <p className="mt-0.5 truncate font-serif text-xl text-astrology-cream">
          {value}
        </p>
        {note && (
          <p className="mt-0.5 text-xs font-medium leading-snug text-astrology-gold">
            {note}
          </p>
        )}
      </div>
      {detail && (
        <p className="max-w-[45%] shrink-0 text-right text-xs font-medium leading-snug text-astrology-gold">
          {detail}
        </p>
      )}
    </div>
  );
}

export default function Panchang() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const day: PanchangDay = useMemo(() => computePanchang(now), [now]);
  const strip: MoonDay[] = useMemo(() => upcomingMoonDays(now), [now]);
  const rashi = useMemo(() => moonRashi(now), [now]);
  const timings = useMemo(() => skyTimings(now), [now]);

  const rows: {
    Icon: LucideIcon;
    label: string;
    value: string;
    note?: string;
    detail?: string;
  }[] = [
    {
      Icon: CalendarDays,
      label: "Var",
      value: day.weekday,
      detail: `Ruled by ${day.varGraha}`,
    },
    {
      Icon: MoonStar,
      label: "Tithi",
      value: day.tithi,
      detail: `${day.paksha} paksha`,
    },
    {
      Icon: Sparkles,
      label: "Nakshatra",
      value: day.nakshatra,
      detail: `Pada ${day.pada}`,
    },
    {
      Icon: Moon,
      label: "Moon sign · Rashi",
      value: rashi.current,
      note: `${rashi.began.from} expired & ${rashi.began.to} began ${formatIST(rashi.began.at, now)}`,
      detail: `${rashi.nextChange.to} from ${formatIST(rashi.nextChange.at, now)}`,
    },
    { Icon: Star, label: "Yoga", value: day.yoga },
    { Icon: Hourglass, label: "Karana", value: day.karana },
  ];

  const timingCells: { label: string; at: Date | null }[] = [
    { label: "Sunrise", at: timings.sunrise },
    { label: "Sunset", at: timings.sunset },
    { label: "Moonrise", at: timings.moonrise },
    { label: "Moonset", at: timings.moonset },
  ];

  return (
    <section
      id="panchang"
      className="relative border-y border-astrology-gold/15 bg-[#150d2e]/80 py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <motion.div {...fadeUp} className="text-center">
          <p className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase">
            Panchang · The almanac
          </p>
          <h2 className="mt-3 font-serif text-3xl text-astrology-cream sm:text-4xl">
            Today&apos;s panchang
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-astrology-cream/60">
            {day.dateLabel} — the five limbs of the Vedic almanac, the
            Moon&apos;s sign and shape, and today&apos;s sun &amp; moon timings,
            computed live from the sky.
          </p>
        </motion.div>

        <motion.div
          {...fadeUp}
          className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-3xl border border-astrology-gold/25 bg-gradient-to-b from-[#1d1440] to-[#160e33] shadow-[0_0_50px_-20px_var(--astrology-gold)]"
        >
          <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
            {/* ————— The moon, live ————— */}
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div
                  className="planetary-halo absolute -inset-5 rounded-full"
                  aria-hidden
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.85 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                >
                  <MoonGlyph
                    elongation={day.elongation}
                    waxing={day.waxing}
                    size={148}
                    label={`${day.phaseName}, ${day.illumination}% illumined`}
                  />
                </motion.div>
              </div>

              <h3 className="mt-5 font-serif text-2xl text-astrology-cream">
                {day.phaseName}
              </h3>
              <p className="mt-1 text-sm text-astrology-cream/60">
                {day.illumination}% illumined ·{" "}
                {day.waxing ? "Waxing" : "Waning"}
              </p>
              <p className="mt-1 text-xs text-astrology-cream/45">
                Day {day.moonAge.toFixed(1)} of the 29.5-day cycle
              </p>

              {/* ————— Shape, day by day ————— */}
              <div className="mt-7 w-full">
                <p className="text-[11px] font-semibold tracking-[0.25em] text-astrology-gold/70 uppercase">
                  Next 7 days
                </p>
                <div className="mt-3 flex items-end justify-between gap-1">
                  {strip.map((d) => (
                    <div
                      key={d.key}
                      className={cn(
                        "flex flex-1 flex-col items-center gap-1 rounded-xl px-0.5 py-2 transition-colors",
                        d.isToday
                          ? "bg-astrology-gold/10 ring-1 ring-astrology-gold/40"
                          : "ring-1 ring-transparent",
                      )}
                      title={`${d.weekday} ${d.day}`}
                    >
                      <MoonGlyph
                        elongation={d.elongation}
                        waxing={d.waxing}
                        size={26}
                        label={`${d.weekday} ${d.day}`}
                      />
                      <span className="text-[10px] text-astrology-cream/55">
                        {d.weekday}
                      </span>
                      <span className="text-[10px] font-medium text-astrology-cream/80">
                        {d.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ————— The five limbs ————— */}
            <div className="flex flex-col justify-center">
              <div className="divide-y divide-astrology-gold/10 border-y border-astrology-gold/15">
                {rows.map((r) => (
                  <PanchangRow key={r.label} {...r} />
                ))}
              </div>

              <p className="mt-4 flex items-center gap-2 text-xs text-astrology-cream/50">
                <span className="relative flex size-2">
                  <span
                    className="absolute inline-flex size-full animate-ping rounded-full bg-astrology-gold/60"
                    aria-hidden
                  />
                  <span className="relative inline-flex size-2 rounded-full bg-astrology-gold" />
                </span>
                Live · recomputed every minute · all timings in IST
              </p>
            </div>
          </div>

          {/* ————— Sunrise, sunset, moonrise, moonset ————— */}
          <div className="border-t border-astrology-gold/15 px-6 py-5 sm:px-10">
            <p className="text-[11px] font-semibold tracking-[0.25em] text-astrology-gold/70 uppercase">
              Sun &amp; Moon today · {PANCHANG_PLACE.name} · IST
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {timingCells.map((c) => (
                <div
                  key={c.label}
                  className="rounded-xl border border-astrology-gold/15 bg-astrology-gold/5 px-4 py-3"
                >
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-astrology-cream/50 uppercase">
                    {c.label}
                  </p>
                  <p className="mt-1 font-serif text-lg text-astrology-cream">
                    {c.at ? formatIST(c.at, now) : "—"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
