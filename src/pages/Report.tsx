import { Link } from "react-router";
import { motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  MessageCircle,
  Package,
  Sparkles,
  Star,
} from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import {
  CONSULT_HOURS,
  REPORT_SERVICE,
  WHATSAPP_DISPLAY,
  buildWhatsAppLink,
  reportEnquiry,
} from "@/lib/site";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

const STEPS = [
  {
    title: "Send your birth details",
    body: "Date, time and place of birth on WhatsApp. If the time is uncertain, tell us — it can still be worked, with the caveat noted in the report.",
  },
  {
    title: "The chart is studied and written",
    body: "The kundli is cast and read by hand first, then written up section by section — grahas, dashas, and the remedies that genuinely apply.",
  },
  {
    title: "The report reaches you",
    body: "As a PDF on WhatsApp or email, or as a printed hard copy by courier. Delivered within a week of your details reaching us.",
  },
];

/**
 * Standalone page for the Complete Vedic Astrology Report, so one link can be
 * shared with people and businesses who need the written report.
 */
export default function Report() {
  const service = REPORT_SERVICE;
  const options = service.deliveryOptions ?? [];
  const priced = options.filter((option) => option.price);
  const feeLine = priced.length
    ? priced.map((option) => `${option.label} ${option.price}`).join(" · ")
    : service.price;

  return (
    <div className="min-h-screen bg-astrology-night text-astrology-cream">
      <SiteHeader />

      <section className="relative overflow-hidden py-16 sm:py-24">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(196,154,58,0.16),transparent_55%)]"
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <p className="inline-flex items-center gap-2 rounded-full border border-astrology-gold/30 bg-astrology-gold/10 px-4 py-1.5 text-xs text-astrology-gold">
              <Star className="size-3.5 fill-astrology-gold" />
              Written report · Cosmic House
            </p>
            <h1 className="mt-6 font-serif text-4xl leading-tight text-astrology-cream sm:text-5xl">
              The Complete
              <span className="mt-2 block text-astrology-gold italic">
                Vedic Astrology Report
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-astrology-cream/70">
              {service.blurb}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-astrology-cream/55">
              {service.duration && (
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-astrology-gold/70" />
                  {service.duration}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <FileText className="size-3.5 text-astrology-gold/70" />
                Fee:{" "}
                <span className="font-medium text-astrology-gold">
                  {feeLine}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-astrology-gold/70" />
                Cosmic House · Kolkata
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.12, ease: "easeOut" }}
            className="rounded-3xl border border-astrology-gold/25 bg-gradient-to-b from-[#1d1440] to-[#160e33] p-7 sm:p-8"
          >
            <p className="text-xs font-semibold tracking-[0.25em] text-astrology-gold/80 uppercase">
              Choose delivery
            </p>
            <div className="mt-4 space-y-3">
              {options.map((option) => {
                const Icon = option.id === "hard-copy" ? Package : FileText;
                return (
                  <a
                    key={option.id}
                    href={buildWhatsAppLink(reportEnquiry(service, option))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-astrology-gold/20 bg-astrology-gold/[0.06] px-4 py-3.5 transition-colors hover:border-astrology-gold/50 hover:bg-astrology-gold/10"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="size-4 shrink-0 text-astrology-gold" />
                      <span>
                        <span className="block text-sm text-astrology-cream">
                          {option.label}
                        </span>
                        {option.note && (
                          <span className="block text-[11px] text-astrology-cream/50">
                            {option.note}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2.5">
                      {option.price && (
                        <span className="text-sm font-medium text-astrology-gold">
                          {option.price}
                        </span>
                      )}
                      <MessageCircle className="size-4 shrink-0 text-astrology-gold/70 transition-colors group-hover:text-astrology-gold" />
                    </span>
                  </a>
                );
              })}
            </div>
            <p className="mt-4 text-[11px] leading-relaxed text-astrology-cream/45">
              Both options open WhatsApp with your enquiry ready to send.
              Prices are in INR. Pay nothing now — the payment is arranged on
              WhatsApp once your birth details are confirmed.
            </p>

            <div className="mt-6 border-t border-astrology-gold/15 pt-5">
              <p className="text-xs font-semibold tracking-[0.25em] text-astrology-gold/80 uppercase">
                What the report covers
              </p>
              <ul className="mt-3 space-y-2">
                {service.includes.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-astrology-cream/70"
                  >
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-astrology-gold/70" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-astrology-cream/40">
              * Delivery charges apply to the printed hard copy and depend on
              courier and location; they are confirmed on WhatsApp before the
              report is dispatched.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="relative py-8 sm:py-12">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="text-center">
            <p className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase">
              How it works
            </p>
            <h2 className="mt-3 font-serif text-3xl text-astrology-cream sm:text-4xl">
              From your birth details to a written report
            </h2>
          </motion.div>

          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.title}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                className="rounded-2xl border border-astrology-gold/15 bg-astrology-gold/[0.04] p-6"
              >
                <span className="flex size-9 items-center justify-center rounded-full border border-astrology-gold/40 bg-astrology-gold/10 font-serif text-sm text-astrology-gold">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-sm font-medium text-astrology-cream">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-astrology-cream/60">
                  {step.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative py-14">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
          <motion.div
            {...fadeUp}
            className="rounded-3xl border border-astrology-gold/25 bg-gradient-to-br from-[#1d1440] to-[#160e33] p-8 text-center sm:p-12"
          >
            <Sparkles className="mx-auto size-6 text-astrology-gold" />
            <h2 className="mt-4 font-serif text-2xl text-astrology-cream sm:text-3xl">
              Order the report, or ask a question first
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-astrology-cream/65">
              Message us on WhatsApp with your birth details and the delivery
              you would like. Replies come within a working day —{" "}
              {CONSULT_HOURS.online}.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href={buildWhatsAppLink(
                  reportEnquiry(service, options[0] ?? { id: "pdf", label: "PDF version" }),
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-medium text-[#0b2e18] transition-colors hover:bg-[#25D366]/90"
              >
                <MessageCircle className="size-4" />
                WhatsApp {WHATSAPP_DISPLAY}
              </a>
              <Link
                to="/book"
                className="inline-flex items-center gap-2 rounded-full border border-astrology-gold/35 px-6 py-3 text-sm text-astrology-gold transition-colors hover:bg-astrology-gold/10"
              >
                <BookOpen className="size-4" />
                See all consultations
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
