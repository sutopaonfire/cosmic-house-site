import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, MoonStar } from "lucide-react";
import { Button } from "@/components/ui/button";

const BLESSINGS = [
  "Welcome — your stars are aligned beautifully today. Walk your path with a light heart.",
  "Welcome. The grahas smile upon your arrival; may this visit bring you clarity.",
  "Auspicious hour — the Moon and Jupiter favour every question you carry today.",
  "Welcome. Shubh labh: the planets conspire quietly in your favour this day.",
  "Welcome — the Moon is kind to you today, and your path is lit.",
];

function pickDailyBlessing(): string {
  const dayIndex = Math.floor(Date.now() / 86_400_000) % BLESSINGS.length;
  return BLESSINGS[dayIndex];
}

const PLANET_GLYPHS = [
  { glyph: "☉", name: "Sun", className: "planet-drift-1" },
  { glyph: "☽", name: "Moon", className: "planet-drift-2" },
  { glyph: "♂", name: "Mars", className: "planet-drift-3" },
  { glyph: "♃", name: "Jupiter", className: "planet-drift-4" },
  { glyph: "♄", name: "Saturn", className: "planet-drift-5" },
  { glyph: "✶", name: "Star", className: "planet-drift-3" },
];

function ConstellationLines() {
  return (
    <svg
      viewBox="0 0 300 120"
      className="h-16 w-full text-astrology-gold/30"
      fill="none"
      aria-hidden
    >
      <polyline
        points="20,80 70,50 120,65 170,35 225,55 280,30"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      {[
        [20, 80],
        [70, 50],
        [120, 65],
        [170, 35],
        [225, 55],
        [280, 30],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="2.5" fill="currentColor" />
          <circle
            cx={x}
            cy={y}
            r="5.5"
            stroke="currentColor"
            strokeWidth="0.6"
            opacity="0.5"
          />
        </g>
      ))}
    </svg>
  );
}

export function WelcomePopup() {
  const [open, setOpen] = useState(false);
  const [blessing, setBlessing] = useState(BLESSINGS[0]);
  const location = useLocation();
  const navigate = useNavigate();

  // The welcome greets visitors on the home page only, so the page they see
  // once the blessing is received is always Home.
  const onHome = location.pathname === "/";

  useEffect(() => {
    if (!onHome) return;
    const timer = window.setTimeout(() => {
      setBlessing(pickDailyBlessing());
      setOpen(true);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [onHome]);

  const close = () => {
    setOpen(false);
    if (location.pathname !== "/") navigate("/");
  };

  if (!onHome) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div
            className="absolute inset-0 bg-astrology-night/80 backdrop-blur-sm"
            onClick={close}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Astrological welcome"
            initial={{ opacity: 0, scale: 0.85, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="planetary-popup relative w-full max-w-md overflow-hidden rounded-3xl border border-astrology-gold/30 bg-gradient-to-b from-astrology-night to-[#1a1033] p-8 text-center shadow-2xl"
          >
            {/* orbiting planets */}
            {PLANET_GLYPHS.map((p) => (
              <span
                key={p.name}
                aria-hidden
                className={`pointer-events-none absolute text-lg text-astrology-gold/70 ${p.className}`}
              >
                {p.glyph}
              </span>
            ))}
            <div
              aria-hidden
              className="planetary-halo pointer-events-none absolute -top-20 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full"
            />

            <div className="relative">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-astrology-gold/40 bg-astrology-gold/10">
                <motion.span
                  className="text-3xl text-astrology-gold"
                  animate={{ rotate: [0, 12, -8, 0] }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <MoonStar className="size-8" />
                </motion.span>
              </div>

              <p className="mt-5 text-[11px] font-medium tracking-[0.3em] text-astrology-gold/80 uppercase">
                Cosmic House · Jyotish Kanya
              </p>

              <h2 className="mt-3 font-serif text-2xl leading-snug text-astrology-cream">
                Your stars are aligned
                <span className="mt-1 block text-astrology-gold">
                  beautifully today
                </span>
              </h2>

              <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-astrology-cream/70">
                {blessing}
              </p>

              <div className="mt-5">
                <ConstellationLines />
              </div>

              <div className="mt-5 flex items-center justify-center gap-3">
                <Button
                  onClick={close}
                  className="rounded-full bg-astrology-gold px-6 font-medium text-astrology-night hover:bg-astrology-gold/90"
                >
                  <Sparkles className="size-4" />
                  Receive the blessing
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
