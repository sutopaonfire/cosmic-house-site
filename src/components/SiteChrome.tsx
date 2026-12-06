import { useState } from "react";
import { Link, useLocation } from "react-router";
import { motion } from "framer-motion";
import { Facebook, Instagram, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ASTROLOGER,
  CONSULT_HOURS,
  GOOGLE_MAPS_URL,
  GOOGLE_REVIEW_URL,
  SOCIALS,
  WHATSAPP_DISPLAY,
  buildWhatsAppLink,
} from "@/lib/site";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/book", label: "Book a Consultation" },
  { to: "/gemstore", label: "Gemstore" },
];

export function SiteHeader() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-astrology-gold/15 bg-astrology-night/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-3">
          <span className="om-glow relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-astrology-gold/50 bg-astrology-gold/10 transition-transform duration-500 group-hover:rotate-180">
            <img
              src="/logo.png"
              alt="Cosmic House"
              className="size-full object-cover"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-astrology-gold/40"
            />
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-base text-astrology-cream">
              Cosmic House
            </span>
            <span className="block text-[11px] tracking-[0.18em] text-astrology-gold/80 uppercase">
              {ASTROLOGER.name} · {ASTROLOGER.title}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {NAV_LINKS.map((link) => {
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm transition-colors",
                  active
                    ? "text-astrology-gold"
                    : "text-astrology-cream/70 hover:text-astrology-cream",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full border border-astrology-gold/30 bg-astrology-gold/10"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          className="flex size-10 items-center justify-center rounded-full border border-astrology-gold/25 text-astrology-cream sm:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-astrology-gold/15 bg-astrology-night/95 px-4 pb-4 sm:hidden">
          <div className="flex flex-col gap-1 pt-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm",
                  location.pathname === link.to
                    ? "bg-astrology-gold/10 text-astrology-gold"
                    : "text-astrology-cream/75",
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-astrology-gold/15 bg-[#120b26]">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-serif text-lg text-astrology-cream">
            Cosmic House
          </p>
          <p className="mt-2 text-sm leading-relaxed text-astrology-cream/60">
            Vedic astrology readings by {ASTROLOGER.name} ({ASTROLOGER.title}) —
            for marriage, career, business and the questions you have carried
            for years.
          </p>
          <p className="mt-3 text-xs text-astrology-cream/40">
            In person, phone or video · Bengali, Hindi &amp; English ·
            Everything stays private
          </p>
          <div className="mt-4 flex items-center gap-3">
            {SOCIALS.map((social) => {
              const Icon = social.id === "facebook" ? Facebook : Instagram;
              return (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Cosmic House on ${social.label}`}
                  title={social.label}
                  className="flex size-9 items-center justify-center rounded-full border border-astrology-gold/30 text-astrology-cream/70 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
                >
                  <Icon className="size-4" />
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-astrology-gold/80 uppercase">
            Explore
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-astrology-cream/65 transition-colors hover:text-astrology-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-astrology-gold/80 uppercase">
            Consult
          </p>
          <p className="mt-3 text-sm text-astrology-cream/65">
            WhatsApp:{" "}
            <a
              href={buildWhatsAppLink(
                "Namaste Sutapa ji, I would like to know more about your consultations.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="text-astrology-gold underline decoration-astrology-gold/40 underline-offset-4 hover:decoration-astrology-gold"
            >
              {WHATSAPP_DISPLAY}
            </a>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-astrology-cream/40">
            A reply within a working day · Nothing to pay yet · Kept between us
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-astrology-gold/80 uppercase">
            Visit
          </p>
          <p className="mt-3 text-sm leading-relaxed text-astrology-cream/65">
            4/57, Gandhi Colony
            <br />
            Netaji Nagar, Kolkata 700092
          </p>
          <p className="mt-2 text-xs text-astrology-cream/45">
            Chamber: {CONSULT_HOURS.chamber}
          </p>
          <p className="mt-1 text-xs text-astrology-cream/45">
            Online: {CONSULT_HOURS.online}
          </p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-astrology-gold underline decoration-astrology-gold/40 underline-offset-4 hover:decoration-astrology-gold"
            >
              Map pin
            </a>
            <a
              href={GOOGLE_REVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-astrology-gold underline decoration-astrology-gold/40 underline-offset-4 hover:decoration-astrology-gold"
            >
              Write a review
            </a>
          </p>
        </div>
      </div>
      <div className="border-t border-astrology-gold/10 py-5 text-center text-xs text-astrology-cream/40">
        ॐ श्री गणेशाय नमः · Cosmic House — Jyotish Kanya · Guidance written in
        your stars, read out loud.
      </div>
    </footer>
  );
}
