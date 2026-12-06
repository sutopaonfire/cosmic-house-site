import { useId, useMemo, useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Gem as GemIcon,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { GEMS, ORDER_STEPS, SUBSTITUTES, inr, type Gem } from "@/lib/gemstore";
import { buildWhatsAppLink } from "@/lib/site";
import { cn } from "@/lib/utils";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

const PLANETS = ["All", ...GEMS.map((g) => g.planet)];

/* ————————————————— Stone geometry ————————————————— */

const TAU = Math.PI * 2;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Stable pseudo-random value, so a stone's facets never change between renders. */
const jitter = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const polar = (r: number, step: number, total: number): [number, number] => {
  const a = (step / total) * TAU - Math.PI / 2;
  const round = (n: number) => Math.round((50 + n) * 100) / 100;
  return [round(r * Math.cos(a)), round(r * Math.sin(a))];
};

const toPoints = (pts: [number, number][]) =>
  pts.map(([x, y]) => `${x},${y}`).join(" ");

/** Regular octagon of half-size r, used for step cuts. */
const octagon = (r: number): [number, number][] => {
  const c = r * 0.42;
  return [
    [50 - r + c, 50 - r],
    [50 + r - c, 50 - r],
    [50 + r, 50 - r + c],
    [50 + r, 50 + r - c],
    [50 + r - c, 50 + r],
    [50 - r + c, 50 + r],
    [50 - r, 50 + r - c],
    [50 - r, 50 - r + c],
  ];
};

type Facet = { points: string; light: number; seed: number };

/** Perceived brightness of a colour, used to stop pale stones looking grey. */
const luminance = (hex: string) => {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

/** A facet shaded by a key light from the upper left. */
function makeFacet(pts: [number, number][], seed: number): Facet {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const len = Math.hypot(cx - 50, cy - 50) || 1;
  const dot = ((cx - 50) / len) * -0.66 + ((cy - 50) / len) * -0.75;
  return { points: toPoints(pts), light: clamp01((dot + 1) / 2), seed };
}

/**
 * Top view of a brilliant cut: eight table facets, sixteen bezel facets and a
 * girdle ring, each with its own brightness so the stone reads as faceted.
 */
function brilliantFacets(): Facet[] {
  const N = 16;
  const G = (i: number) => polar(55, i, N);
  const M = (i: number) => polar(34, i, N);
  const T = (i: number) => polar(19, i, 8);
  const facets: Facet[] = [];

  for (let j = 0; j < 8; j++) {
    facets.push(makeFacet([T(j), M(2 * j), M(2 * j + 1), T(j + 1)], j));
    facets.push(makeFacet([T(j + 1), M(2 * j + 1), M(2 * j + 2)], j + 8.5));
  }
  for (let i = 0; i < N; i++) {
    facets.push(makeFacet([M(i), G(i), G(i + 1)], i + 20));
    facets.push(makeFacet([M(i), G(i + 1), M(i + 1)], i + 40));
  }

  return facets;
}

/** Step cut: concentric octagons, each ring split into eight flat facets. */
function stepFacets(): Facet[] {
  const radii = [46, 35.5, 26, 18.5];
  const facets: Facet[] = [];
  for (let b = 0; b < radii.length - 1; b++) {
    const outer = octagon(radii[b]);
    const inner = octagon(radii[b + 1]);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      facets.push(
        makeFacet([outer[i], outer[j], inner[j], inner[i]], b * 8 + i),
      );
    }
  }
  return facets;
}

const FACETS = brilliantFacets();
const STEP_FACETS = stepFacets();
const TABLE = toPoints(Array.from({ length: 8 }, (_, i) => polar(19, i, 8)));
const STEP_TABLE = toPoints(octagon(12.5));

function FacetPoly({ facet, dim = 1 }: { facet: Facet; dim?: number }) {
  const light = clamp01(facet.light + (jitter(facet.seed) - 0.5) * 0.28);
  const fill =
    light > 0.5
      ? `rgba(255,255,255,${((light - 0.5) * 1.15).toFixed(3)})`
      : `rgba(12,4,26,${((0.5 - light) * 0.9 * dim).toFixed(3)})`;
  return (
    <polygon
      points={facet.points}
      fill={fill}
      stroke={
        light > 0.68 ? "rgba(255,255,255,0.26)" : "rgba(255,255,255,0.08)"
      }
      strokeWidth="0.45"
    />
  );
}

const SPARKS = [
  { top: "7%", left: "15%", size: 13, delay: 0 },
  { top: "33%", left: "70%", size: 9, delay: 0.9 },
  { top: "63%", left: "27%", size: 8, delay: 1.7 },
  { top: "19%", left: "49%", size: 6.5, delay: 2.4 },
];

/** A stone drawn in its own colours and cut — faceted, step cut or cabochon. */
function Stone({
  gem,
  size = 104,
  className,
  sparkle = false,
}: {
  gem: Gem;
  size?: number;
  className?: string;
  sparkle?: boolean;
}) {
  const uid = `gem${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const cut = gem.cut;
  // Pale stones need much less shadow, or their facets turn grey.
  const dim = 1.05 - luminance(gem.colors[1]) * 0.7;

  const outline =
    cut === "oval" ? (
      <ellipse cx="50" cy="50" rx="48" ry="35" />
    ) : cut === "cushion" ? (
      <rect x="5" y="5" width="90" height="90" rx="26" />
    ) : cut === "step" ? (
      <polygon points={toPoints(octagon(46))} />
    ) : (
      <circle cx="50" cy="50" r="47" />
    );

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <div
        className="absolute inset-[10%] rounded-full opacity-60 blur-xl"
        style={{
          background: `radial-gradient(circle, ${gem.colors[1]} 0%, transparent 72%)`,
        }}
      />

      <svg viewBox="0 0 100 100" className="relative h-full w-full">
        <defs>
          <radialGradient id={`${uid}-body`} cx="38%" cy="30%" r="78%">
            <stop offset="0%" stopColor={gem.colors[0]} />
            <stop offset="46%" stopColor={gem.colors[1]} />
            <stop offset="100%" stopColor={gem.colors[2]} />
          </radialGradient>
          <linearGradient id={`${uid}-table`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="45%" stopColor={gem.colors[0]} stopOpacity="0.55" />
            <stop offset="100%" stopColor={gem.colors[1]} stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id={`${uid}-band`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="44%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="56%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <filter
            id={`${uid}-soft`}
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <clipPath id={`${uid}-clip`}>{outline}</clipPath>
        </defs>

        {cut === "cabochon" ? (
          <g clipPath={`url(#${uid}-clip)`}>
            <rect width="100" height="100" fill={`url(#${uid}-body)`} />
            {/* dome shading — darker towards the lower right */}
            <ellipse
              cx="66"
              cy="66"
              rx="34"
              ry="30"
              fill={gem.colors[2]}
              opacity="0.45"
              filter={`url(#${uid}-soft)`}
            />
            <ellipse
              cx="43"
              cy="72"
              rx="24"
              ry="12"
              fill="#ffffff"
              opacity="0.18"
              filter={`url(#${uid}-soft)`}
            />
            {gem.id === "pearl" && (
              <>
                <ellipse
                  cx="63"
                  cy="60"
                  rx="26"
                  ry="18"
                  fill="#f6c1d8"
                  opacity="0.35"
                  filter={`url(#${uid}-soft)`}
                />
                <ellipse
                  cx="40"
                  cy="68"
                  rx="22"
                  ry="13"
                  fill="#bcd7ff"
                  opacity="0.28"
                  filter={`url(#${uid}-soft)`}
                />
              </>
            )}
            {gem.id === "cats-eye" && (
              <rect
                className={sparkle ? "gem-catseye" : undefined}
                x="34"
                y="-10"
                width="32"
                height="120"
                fill={`url(#${uid}-band)`}
              />
            )}
            {/* broad window light, then the crisp specular that sells the dome */}
            <ellipse
              cx="35"
              cy="30"
              rx="23"
              ry="15"
              fill="#ffffff"
              opacity="0.4"
              transform="rotate(-26 35 30)"
              filter={`url(#${uid}-soft)`}
            />
            <ellipse
              cx="32"
              cy="27"
              rx="8"
              ry="4.2"
              fill="#ffffff"
              opacity="0.9"
              transform="rotate(-28 32 27)"
            />
            <ellipse
              cx="38"
              cy="33"
              rx="3"
              ry="1.8"
              fill="#ffffff"
              opacity="0.6"
              transform="rotate(-28 38 33)"
            />
          </g>
        ) : cut === "step" ? (
          <g clipPath={`url(#${uid}-clip)`}>
            <rect width="100" height="100" fill={`url(#${uid}-body)`} />
            {STEP_FACETS.map((facet, i) => (
              <FacetPoly key={i} facet={facet} dim={dim} />
            ))}
            <polygon
              points={STEP_TABLE}
              fill={`url(#${uid}-table)`}
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="0.7"
            />
            <ellipse
              cx="31"
              cy="27"
              rx="11"
              ry="6.5"
              fill="#ffffff"
              opacity="0.55"
              transform="rotate(-30 31 27)"
              filter={`url(#${uid}-soft)`}
            />
            <ellipse
              cx="68"
              cy="73"
              rx="15"
              ry="8"
              fill={gem.colors[2]}
              opacity="0.4"
              filter={`url(#${uid}-soft)`}
            />
          </g>
        ) : (
          <g clipPath={`url(#${uid}-clip)`}>
            <rect width="100" height="100" fill={`url(#${uid}-body)`} />
            {FACETS.map((facet, i) => (
              <FacetPoly key={i} facet={facet} dim={dim} />
            ))}
            <polygon
              points={TABLE}
              fill={`url(#${uid}-table)`}
              stroke="rgba(255,255,255,0.38)"
              strokeWidth="0.6"
            />
            <ellipse
              cx="33"
              cy="27"
              rx="11"
              ry="6.5"
              fill="#ffffff"
              opacity="0.6"
              transform="rotate(-28 33 27)"
              filter={`url(#${uid}-soft)`}
            />
            <ellipse
              cx="67"
              cy="72"
              rx="14"
              ry="8"
              fill={gem.colors[2]}
              opacity="0.45"
              transform="rotate(30 67 72)"
              filter={`url(#${uid}-soft)`}
            />
          </g>
        )}

        <g fill="none" stroke="rgba(255,255,255,0.34)" strokeWidth="1.1">
          {outline}
        </g>
      </svg>

      {sparkle &&
        SPARKS.map((s, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="gem-sparkle pointer-events-none absolute"
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}%`,
              height: `${s.size}%`,
              animationDelay: `${s.delay}s`,
            }}
          >
            <path
              d="M12 0 14.2 9.8 24 12 14.2 14.2 12 24 9.8 14.2 0 12 9.8 9.8Z"
              fill="#ffffff"
            />
            <circle cx="12" cy="12" r="2" fill="#ffffff" />
          </svg>
        ))}
    </div>
  );
}

function PlanetChip({ gem }: { gem: Gem }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-astrology-gold/25 bg-astrology-gold/10 px-3 py-1 text-[11px] tracking-[0.16em] text-astrology-gold uppercase">
      <span className="text-sm leading-none">{gem.planetSymbol}</span>
      {gem.planet}
    </span>
  );
}

export default function Gemstore() {
  const [planet, setPlanet] = useState("All");
  const [openGem, setOpenGem] = useState<Gem | null>(null);
  const [sparkle, setSparkle] = useState(true);

  const visible = useMemo(
    () => (planet === "All" ? GEMS : GEMS.filter((g) => g.planet === planet)),
    [planet],
  );

  const enquiryLink = (gem: Gem) =>
    buildWhatsAppLink(
      `Namaste Sutapa ji, I would like to ask about the ${gem.name} (${gem.sanskrit}) from the Cosmic House gemstore — ${inr(gem.price)} for ${gem.carat}. My birth details are: date ___, time ___, place ___.`,
    );

  const adviceLink = buildWhatsAppLink(
    "Namaste Sutapa ji, I would like a gemstone recommendation from my kundli before I buy anything.",
  );

  return (
    <div className="min-h-screen bg-astrology-night text-astrology-cream">
      <SiteHeader />

      {/* ————— Hero ————— */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(196,154,58,0.18),transparent_58%)]"
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-astrology-gold/30 bg-astrology-gold/10 px-4 py-1.5 text-xs tracking-[0.2em] text-astrology-gold uppercase">
              <GemIcon className="size-3.5" /> The gemstore · Navaratna
            </span>

            <h1 className="mt-6 font-serif text-4xl leading-tight text-astrology-cream sm:text-5xl lg:text-[3.3rem]">
              Nine stones. One graha each.
              <span className="mt-2 block text-astrology-gold italic">
                Chosen from your chart, not a catalogue.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-astrology-cream/70">
              Certified, untreated navaratna stones kept at Cosmic House — ruby
              for the Sun, pearl for the Moon, blue sapphire for Saturn, and the
              rest. Every stone below is priced, set in the metal your chart
              asks for, energised on its own day and sent insured across India.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-astrology-gold px-7 font-medium text-astrology-night hover:bg-astrology-gold/90"
              >
                <a href={adviceLink} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-4" />
                  Ask which stone is yours
                </a>
              </Button>
              <a
                href="#stones"
                className="rounded-full border border-astrology-gold/30 px-6 py-3 text-sm text-astrology-cream/80 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
              >
                Browse the nine <ArrowRight className="ml-1 inline size-4" />
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-astrology-cream/55">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-astrology-gold/70" /> Lab
                certificate with every stone
              </li>
              <li className="flex items-center gap-1.5">
                <Truck className="size-3.5 text-astrology-gold/70" /> Insured
                courier across India
              </li>
              <li className="flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-astrology-gold/70" />{" "}
                Energised on its own day
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
            className="relative mx-auto hidden w-full max-w-sm lg:block"
          >
            <div
              className="planetary-halo absolute -inset-6 rounded-full"
              aria-hidden
            />
            <div className="relative grid grid-cols-3 place-items-center gap-5 rounded-[2rem] border border-astrology-gold/20 bg-gradient-to-b from-[#1d1440] to-[#160e33] p-8">
              {GEMS.slice(0, 9).map((gem) => (
                <div key={gem.id} className="relative">
                  <Stone gem={gem} size={64} sparkle={sparkle} />
                  <span className="mt-2 block text-center text-[10px] tracking-[0.12em] text-astrology-cream/50 uppercase">
                    {gem.planet}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ————— The nine stones ————— */}
      <section
        id="stones"
        className="relative scroll-mt-20 border-t border-astrology-gold/10 py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.div
            {...fadeUp}
            className="flex flex-wrap items-end justify-between gap-6"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase">
                Navaratna
              </p>
              <h2 className="mt-3 font-serif text-3xl text-astrology-cream sm:text-4xl">
                The nine planetary stones
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-astrology-cream/60">
                Tap a stone to see who it is worn for, which finger and day, its
                mantra and its price. Each stone is set and energised before it
                leaves Cosmic House — never sold loose from a catalogue.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {PLANETS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPlanet(p)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-xs tracking-wide transition-colors",
                    planet === p
                      ? "border-astrology-gold/60 bg-astrology-gold/15 text-astrology-gold"
                      : "border-astrology-gold/15 text-astrology-cream/65 hover:border-astrology-gold/40 hover:text-astrology-cream",
                  )}
                >
                  {p}
                </button>
              ))}
              <label
                htmlFor="stone-glitter"
                className="ml-1 flex cursor-pointer items-center gap-2 rounded-full border border-astrology-gold/25 bg-astrology-gold/5 px-4 py-1.5 text-xs text-astrology-cream/70"
              >
                <Sparkles className="size-3.5 text-astrology-gold/80" />
                Glitter
                <Switch
                  id="stone-glitter"
                  checked={sparkle}
                  onCheckedChange={setSparkle}
                  aria-label="Show glitter on the stones"
                  className="h-4 w-7 data-[state=checked]:bg-astrology-gold data-[state=unchecked]:bg-astrology-cream/20"
                />
              </label>
            </div>
          </motion.div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((gem, i) => (
              <motion.article
                key={gem.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.45,
                  delay: i * 0.04,
                  ease: "easeOut",
                }}
                className="group flex flex-col rounded-3xl border border-astrology-gold/18 bg-gradient-to-b from-[#1d1440] to-[#160e33] p-6 transition-colors hover:border-astrology-gold/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <Stone
                    gem={gem}
                    size={88}
                    sparkle={sparkle}
                    className="transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <PlanetChip gem={gem} />
                </div>

                <h3 className="mt-5 font-serif text-2xl text-astrology-cream">
                  {gem.name}
                </h3>
                <p className="mt-0.5 text-xs tracking-[0.18em] text-astrology-cream/45 uppercase">
                  {gem.sanskrit} · {gem.carat}
                </p>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-astrology-cream/65">
                  {gem.blurb}
                </p>

                <div className="mt-5 border-t border-astrology-gold/12 pt-4">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] tracking-[0.2em] text-astrology-cream/45 uppercase">
                        Price
                      </p>
                      <p className="mt-0.5 font-serif text-2xl leading-none text-astrology-gold">
                        {inr(gem.price)}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setOpenGem(gem)}
                      className="cursor-pointer rounded-full border-astrology-gold/35 bg-transparent text-xs text-astrology-gold hover:bg-astrology-gold/10 hover:text-astrology-gold"
                    >
                      View stone
                    </Button>
                  </div>
                  <p className="mt-3 text-[11px] text-astrology-cream/40">
                    Set in {gem.metal.toLowerCase()} · lab certificate included
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ————— Substitute stones ————— */}
      <section
        id="substitutes"
        className="relative scroll-mt-20 border-t border-astrology-gold/10 bg-[#150d2e]/60 py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase">
              Substitute stones
            </p>
            <h2 className="mt-3 font-serif text-3xl text-astrology-cream sm:text-4xl">
              The same graha, a gentler price
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-astrology-cream/60">
              Where a navaratna is out of reach, a substitute does the same work
              for its planet. Sutapa ji recommends one from your chart — never
              from this list alone.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SUBSTITUTES.map((stone, i) => (
              <motion.div
                key={stone.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.4,
                  delay: (i % 3) * 0.05,
                  ease: "easeOut",
                }}
                className="flex items-center gap-4 rounded-2xl border border-astrology-gold/18 bg-gradient-to-b from-[#1d1440] to-[#160e33] p-4"
              >
                <span
                  aria-hidden
                  className="size-10 shrink-0 rounded-full border border-white/20 shadow-[inset_0_-4px_8px_rgba(0,0,0,0.45)]"
                  style={{
                    background: `radial-gradient(circle at 34% 28%, ${stone.colors[0]}, ${stone.colors[1]})`,
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-lg text-astrology-cream">
                    {stone.name}
                  </p>
                  <p className="text-[11px] tracking-[0.14em] text-astrology-cream/45 uppercase">
                    {stone.planetSymbol} {stone.planet} · Substitute
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-serif text-lg text-astrology-gold">
                    {stone.price}
                  </p>
                  <a
                    href={buildWhatsAppLink(
                      `Namaste Sutapa ji, I would like to ask about the ${stone.name} (${stone.planet}) substitute stone — ${stone.price}. My birth details are: date ___, time ___, place ___.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-astrology-cream/50 underline decoration-astrology-gold/30 underline-offset-4 hover:text-astrology-gold"
                  >
                    Enquire
                  </a>
                </div>
              </motion.div>
            ))}
          </div>

          <p className="mt-6 text-xs leading-relaxed text-astrology-cream/40">
            Prices in Indian rupees, per stone. Setting, energising and insured
            delivery are quoted with the stone.
          </p>
        </div>
      </section>

      {/* ————— How ordering works ————— */}
      <section className="relative border-t border-astrology-gold/10 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="text-center">
            <p className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase">
              How a stone reaches you
            </p>
            <h2 className="mt-3 font-serif text-3xl text-astrology-cream sm:text-4xl">
              Three steps, and no guessing
            </h2>
          </motion.div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ORDER_STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                {...fadeUp}
                className="rounded-3xl border border-astrology-gold/18 bg-astrology-gold/[0.04] p-6"
              >
                <span className="flex size-9 items-center justify-center rounded-full border border-astrology-gold/40 bg-astrology-gold/10 font-serif text-sm text-astrology-gold">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-serif text-xl text-astrology-cream">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-astrology-cream/65">
                  {step.body}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            {...fadeUp}
            className="mt-10 rounded-3xl border border-astrology-gold/25 bg-gradient-to-br from-[#1d1440] to-[#160e33] p-8 text-center sm:p-12"
          >
            <span className="text-3xl text-astrology-gold">✶</span>
            <h3 className="mt-4 font-serif text-2xl text-astrology-cream sm:text-3xl">
              Not sure a stone is right for you?
            </h3>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-astrology-cream/65">
              A gemstone is a remedy, and a wrong one costs more than money.
              Book a reading first and none of the nine is recommended unless
              the chart genuinely calls for it.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-astrology-gold px-7 font-medium text-astrology-night hover:bg-astrology-gold/90"
              >
                <Link to="/book">
                  <Star className="size-4" /> Book a consultation
                </Link>
              </Button>
              <a
                href={adviceLink}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-astrology-gold/35 px-6 py-3 text-sm text-astrology-gold transition-colors hover:bg-astrology-gold/10"
              >
                WhatsApp the gemstore
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      <SiteFooter />

      {/* ————— Stone detail ————— */}
      <Dialog
        open={openGem !== null}
        onOpenChange={(o) => !o && setOpenGem(null)}
      >
        <DialogContent className="max-h-[88vh] overflow-y-auto rounded-3xl border-astrology-gold/25 bg-[#160e33] text-astrology-cream sm:max-w-lg">
          {openGem && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <Stone gem={openGem} size={72} sparkle={sparkle} />
                  <div>
                    <DialogTitle className="font-serif text-2xl text-astrology-cream">
                      {openGem.name}
                    </DialogTitle>
                    <DialogDescription className="text-xs tracking-[0.18em] text-astrology-cream/50 uppercase">
                      {openGem.sanskrit} · {openGem.carat}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="mt-4">
                <PlanetChip gem={openGem} />
                <p className="mt-4 text-sm leading-relaxed text-astrology-cream/75">
                  {openGem.blurb}
                </p>

                <p className="mt-5 text-xs font-semibold tracking-[0.22em] text-astrology-gold/80 uppercase">
                  Traditionally worn for
                </p>
                <ul className="mt-2 space-y-2">
                  {openGem.wearFor.map((w) => (
                    <li
                      key={w}
                      className="flex items-start gap-2 text-sm text-astrology-cream/75"
                    >
                      <Sparkles className="mt-0.5 size-3.5 shrink-0 text-astrology-gold/70" />
                      {w}
                    </li>
                  ))}
                </ul>

                <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  {[
                    ["Metal", openGem.metal],
                    ["Finger", openGem.finger],
                    ["Day", openGem.day],
                    ["Mantra", openGem.mantra],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="rounded-xl border border-astrology-gold/15 bg-astrology-gold/5 px-3 py-2"
                    >
                      <dt className="text-[10px] tracking-[0.18em] text-astrology-cream/45 uppercase">
                        {k}
                      </dt>
                      <dd className="mt-0.5 text-astrology-cream/85">{v}</dd>
                    </div>
                  ))}
                </dl>

                {openGem.note && (
                  <p className="mt-4 rounded-xl border border-astrology-gold/20 bg-astrology-gold/5 px-3 py-2 text-xs leading-relaxed text-astrology-cream/60">
                    {openGem.note}
                  </p>
                )}
              </div>

              <DialogFooter className="mt-6 flex-col gap-3 sm:flex-col">
                <div className="flex w-full items-center justify-between border-t border-astrology-gold/15 pt-4">
                  <span className="text-[11px] tracking-[0.2em] text-astrology-cream/50 uppercase">
                    Price
                  </span>
                  <span className="font-serif text-2xl text-astrology-gold">
                    {inr(openGem.price)}
                  </span>
                </div>
                <Button
                  asChild
                  className="w-full rounded-full bg-astrology-gold font-medium text-astrology-night hover:bg-astrology-gold/90"
                >
                  <a
                    href={enquiryLink(openGem)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="size-4" /> Ask about this stone
                  </a>
                </Button>
                <p className="text-center text-[11px] leading-relaxed text-astrology-cream/40">
                  Send your birth details and Sutapa ji will confirm the stone —
                  or tell you whether a substitute will do the same work —
                  before anything is set.
                </p>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
