import { useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  IndianRupee,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  Sparkles,
  Star,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import {
  SERVICES,
  CONSULT_HOURS,
  GOOGLE_DIRECTIONS_URL,
  GOOGLE_REVIEW_URL,
  WHATSAPP_DISPLAY,
  buildWhatsAppLink,
  type DeliveryOption,
  type Service,
} from "@/lib/site";
import { cn } from "@/lib/utils";

const PROCESS_STEPS = [
  {
    title: "You send your birth details",
    body: "Date, time and place of birth, plus whatever is on your mind. Two minutes on the form below.",
  },
  {
    title: "We fix a time",
    body: "Sutapa ji calls or messages you within a working day and you settle on a slot that suits you — at the chamber, or over phone or video.",
  },
  {
    title: "The chart is studied first",
    body: "Your kundli is cast and read before you speak, so the whole sitting is spent on you rather than on arithmetic.",
  },
  {
    title: "You leave with something to do",
    body: "Not a prophecy. A period, a direction and two or three practical steps, written down so you still have them next month.",
  },
];

const REASSURANCES = [
  {
    icon: CalendarClock,
    title: "A reply within a day",
    body: "You will hear back on the number you give, by call or WhatsApp.",
  },
  {
    icon: IndianRupee,
    title: "Nothing to pay yet",
    body: "The fee is settled once a time is agreed that suits you.",
  },
  {
    icon: Lock,
    title: "Kept between us",
    body: "Birth details and whatever you share stay in this room.",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

type FormState = {
  name: string;
  dob: string;
  tob: string;
  birthPlace: string;
  service: string;
  phone: string;
  notes: string;
};

const INITIAL_FORM: FormState = {
  name: "",
  dob: "",
  tob: "",
  birthPlace: "",
  service: "",
  phone: "",
  notes: "",
};

function buildWhatsAppSummary(form: FormState): string {
  const service = SERVICES.find((s) => s.id === form.service);
  return [
    `Namaste Sutapa ji, I have just submitted a booking request on the Cosmic House website.`,
    ``,
    `Name: ${form.name}`,
    `Date of birth: ${form.dob}`,
    `Time of birth: ${form.tob}`,
    `Place of birth: ${form.birthPlace}`,
    `Service: ${service ? service.name : form.service}`,
    `Phone: ${form.phone}`,
    form.notes ? `Notes: ${form.notes}` : null,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

/** WhatsApp enquiry for a report delivery choice (PDF or hard copy). */
function reportEnquiry(service: Service, option: DeliveryOption): string {
  const delivery = option.note
    ? `${option.label} (delivery charges applicable)`
    : option.label;
  return [
    `Namaste Sutapa ji, I would like the ${service.name} — ${delivery}.`,
    `My birth details are: date ___, time ___, place ___.`,
    `Please let me know the fee and how to proceed.`,
  ].join(" ");
}

export default function Book() {
  const createBooking = useMutation(api.bookings.createBooking);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const waDirect = useMemo(
    () =>
      buildWhatsAppLink(
        "Namaste Sutapa ji, I would like to book a consultation at Cosmic House.",
      ),
    [],
  );

  const set = (key: keyof FormState) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const selectedService = SERVICES.find((s) => s.id === form.service);

  const canSubmit =
    form.name.trim().length > 1 &&
    /^\d{4}-\d{2}-\d{2}$/.test(form.dob) &&
    /^\d{2}:\d{2}$/.test(form.tob) &&
    form.birthPlace.trim().length > 1 &&
    form.service !== "" &&
    /^[\d+\-\s]{8,15}$/.test(form.phone.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await createBooking({
        name: form.name.trim(),
        dob: form.dob,
        tob: form.tob,
        birthPlace: form.birthPlace.trim(),
        service: form.service,
        phone: form.phone.trim(),
        notes: form.notes.trim() || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again or WhatsApp us directly.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-astrology-night text-astrology-cream">
      <SiteHeader />

      {/* ————— Hero ————— */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(196,154,58,0.14),transparent_55%)]"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 text-center sm:px-6">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs font-semibold tracking-[0.3em] text-astrology-gold/80 uppercase"
          >
            Booking
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="mx-auto mt-3 max-w-2xl font-serif text-4xl text-astrology-cream sm:text-5xl"
          >
            Book your consultation
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16 }}
            className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-astrology-cream/65"
          >
            Fill in your birth details and Sutapa ji will come back to you
            within one working day with a confirmed time. If anything is
            missing, it will be sorted out on the call.
          </motion.p>
        </div>
      </section>

      {/* ————— Services ————— */}
      <section className="relative py-8 sm:py-12">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <motion.div {...fadeUp} className="text-center">
            <h2 className="font-serif text-3xl text-astrology-cream">
              What you can sit down and ask about
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-astrology-cream/60">
              Every fee below is the whole fee. Nothing is added afterwards, and
              no reading is sold to you on the call.
            </p>
          </motion.div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service, i) => (
              <motion.div
                key={service.id}
                role="button"
                tabIndex={0}
                onClick={() => set("service")(service.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    set("service")(service.id);
                  }
                }}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
                className={cn(
                  "relative flex flex-col rounded-2xl border p-6 text-left transition-all",
                  form.service === service.id
                    ? "border-astrology-gold/60 bg-astrology-gold/10 shadow-[0_0_24px_-6px_var(--astrology-gold)]"
                    : "border-astrology-gold/15 bg-astrology-gold/[0.04] hover:border-astrology-gold/40",
                )}
              >
                {service.popular && (
                  <span className="absolute -top-2.5 right-4 rounded-full bg-astrology-gold px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-astrology-night uppercase">
                    Most asked for
                  </span>
                )}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-lg leading-snug text-astrology-cream">
                    {service.name}
                  </h3>
                  {form.service === service.id && (
                    <CheckCircle2 className="size-5 shrink-0 text-astrology-gold" />
                  )}
                </div>
                <p className="mt-2 flex items-center gap-3 text-xs text-astrology-cream/55">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3 text-astrology-gold/70" />
                    {service.duration}
                  </span>
                  {service.price.startsWith("₹") ? (
                    <span className="flex items-center gap-0.5 font-medium text-astrology-gold">
                      <IndianRupee className="size-3" />
                      {service.price.replace("₹", "")}
                    </span>
                  ) : (
                    <span className="font-medium text-astrology-gold">
                      {service.price}
                    </span>
                  )}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-astrology-cream/70">
                  {service.blurb}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-astrology-gold/10 pt-3">
                  {service.includes.map((inc) => (
                    <li
                      key={inc}
                      className="flex items-start gap-2 text-xs text-astrology-cream/60"
                    >
                      <Star className="mt-0.5 size-2.5 shrink-0 fill-astrology-gold/50 text-astrology-gold/50" />
                      {inc}
                    </li>
                  ))}
                </ul>

                {service.deliveryOptions && (
                  <div className="mt-4 border-t border-astrology-gold/10 pt-3">
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-astrology-gold/70 uppercase">
                      Choose delivery
                    </p>
                    <div className="mt-2 flex flex-col gap-2">
                      {service.deliveryOptions.map((option) => (
                        <a
                          key={option.id}
                          href={buildWhatsAppLink(
                            reportEnquiry(service, option),
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.stopPropagation();
                            set("service")(service.id);
                          }}
                          className="flex items-center justify-between gap-2 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-3.5 py-2 text-xs text-[#8ef0b4] transition-colors hover:bg-[#25D366]/20"
                        >
                          <span>
                            {option.label}
                            {option.note && (
                              <span className="ml-1 text-[10px] text-[#8ef0b4]/70">
                                {option.note}
                              </span>
                            )}
                          </span>
                          <MessageCircle className="size-3.5 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ————— Booking form + reassurances ————— */}
      <section id="booking-form" className="relative py-14 sm:py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div {...fadeUp}>
            {submitted ? (
              <div className="rounded-3xl border border-astrology-gold/30 bg-gradient-to-b from-[#1d1440] to-[#160e33] p-10 text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-astrology-gold/40 bg-astrology-gold/10">
                  <BadgeCheck className="size-8 text-astrology-gold" />
                </div>
                <h2 className="mt-6 font-serif text-3xl text-astrology-cream">
                  Your request is with the stars
                </h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-astrology-cream/70">
                  Thank you, {form.name.split(" ")[0]}. Your birth details have
                  reached Cosmic House. Sutapa ji will call or WhatsApp you on{" "}
                  <span className="text-astrology-gold">{form.phone}</span>{" "}
                  within one working day.
                </p>
                <p className="mt-3 text-xs text-astrology-cream/50">
                  Want to speed things up? Send the same details on WhatsApp
                  with one tap below.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <Button
                    asChild
                    className="rounded-full bg-[#25D366] font-medium text-[#0b2e18] hover:bg-[#25D366]/90"
                  >
                    <a
                      href={buildWhatsAppLink(buildWhatsAppSummary(form))}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="size-4" />
                      Send on WhatsApp
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setForm(INITIAL_FORM);
                      setSubmitted(false);
                    }}
                    className="rounded-full border-astrology-gold/30 bg-transparent text-astrology-cream/80 hover:bg-astrology-gold/10 hover:text-astrology-gold"
                  >
                    Book for someone else
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-astrology-gold/25 bg-gradient-to-b from-[#1d1440] to-[#160e33] p-6 sm:p-8"
              >
                <h2 className="font-serif text-2xl text-astrology-cream">
                  Your birth details
                </h2>
                <p className="mt-1.5 text-xs text-astrology-cream/55">
                  Everything stays private — used only to cast your kundli.
                </p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label
                      htmlFor="bk-name"
                      className="text-astrology-cream/80"
                    >
                      Full name <span className="text-astrology-gold">*</span>
                    </Label>
                    <Input
                      id="bk-name"
                      value={form.name}
                      onChange={(e) => set("name")(e.target.value)}
                      placeholder="As it should appear on the chart"
                      className="border-astrology-gold/20 bg-astrology-night/60 text-astrology-cream placeholder:text-astrology-cream/30 focus-visible:ring-astrology-gold/50"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label
                      htmlFor="bk-phone"
                      className="text-astrology-cream/80"
                    >
                      Phone / WhatsApp{" "}
                      <span className="text-astrology-gold">*</span>
                    </Label>
                    <Input
                      id="bk-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => set("phone")(e.target.value)}
                      placeholder="+91 …"
                      className="border-astrology-gold/20 bg-astrology-night/60 text-astrology-cream placeholder:text-astrology-cream/30 focus-visible:ring-astrology-gold/50"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="bk-dob" className="text-astrology-cream/80">
                      Date of birth{" "}
                      <span className="text-astrology-gold">*</span>
                    </Label>
                    <Input
                      id="bk-dob"
                      type="date"
                      value={form.dob}
                      onChange={(e) => set("dob")(e.target.value)}
                      className="border-astrology-gold/20 bg-astrology-night/60 text-astrology-cream [color-scheme:dark] focus-visible:ring-astrology-gold/50"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="bk-tob" className="text-astrology-cream/80">
                      Time of birth{" "}
                      <span className="text-astrology-gold">*</span>
                    </Label>
                    <Input
                      id="bk-tob"
                      type="time"
                      value={form.tob}
                      onChange={(e) => set("tob")(e.target.value)}
                      className="border-astrology-gold/20 bg-astrology-night/60 text-astrology-cream [color-scheme:dark] focus-visible:ring-astrology-gold/50"
                      required
                    />
                  </div>

                  <div className="grid gap-2 sm:col-span-2">
                    <Label
                      htmlFor="bk-place"
                      className="text-astrology-cream/80"
                    >
                      Place of birth{" "}
                      <span className="text-astrology-gold">*</span>
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-astrology-gold/50" />
                      <Input
                        id="bk-place"
                        value={form.birthPlace}
                        onChange={(e) => set("birthPlace")(e.target.value)}
                        placeholder="Village / town / city, state or country"
                        className="border-astrology-gold/20 bg-astrology-night/60 pl-9 text-astrology-cream placeholder:text-astrology-cream/30 focus-visible:ring-astrology-gold/50"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-2 sm:col-span-2">
                    <Label className="text-astrology-cream/80">
                      Choose a consultation{" "}
                      <span className="text-astrology-gold">*</span>
                    </Label>
                    <Select
                      value={form.service}
                      onValueChange={(v) => set("service")(v)}
                      required
                    >
                      <SelectTrigger className="w-full border-astrology-gold/20 bg-astrology-night/60 text-astrology-cream data-[placeholder]:text-astrology-cream/35">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent className="border-astrology-gold/25 border bg-[#1d1440] text-astrology-cream">
                        {SERVICES.map((s) => (
                          <SelectItem
                            key={s.id}
                            value={s.id}
                            className="focus:bg-astrology-gold/15 focus:text-astrology-gold"
                          >
                            {s.name} — {s.price} · {s.duration}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedService && (
                      <p className="mt-1 text-xs leading-relaxed text-astrology-cream/55">
                        {selectedService.blurb}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-2 sm:col-span-2">
                    <Label
                      htmlFor="bk-notes"
                      className="text-astrology-cream/80"
                    >
                      What is on your mind?{" "}
                      <span className="text-astrology-cream/40">
                        (optional)
                      </span>
                    </Label>
                    <Textarea
                      id="bk-notes"
                      value={form.notes}
                      onChange={(e) => set("notes")(e.target.value)}
                      placeholder="Marriage, career, business, health — a line or two is enough."
                      rows={3}
                      className="resize-none border-astrology-gold/20 bg-astrology-night/60 text-astrology-cream placeholder:text-astrology-cream/30 focus-visible:ring-astrology-gold/50"
                    />
                  </div>
                </div>

                {error && (
                  <p className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {error}
                  </p>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Button
                    type="submit"
                    disabled={!canSubmit || submitting}
                    className="rounded-full bg-astrology-gold px-7 font-medium text-astrology-night hover:bg-astrology-gold/90 disabled:opacity-45"
                  >
                    {submitting ? (
                      "Sending to the stars…"
                    ) : (
                      <>
                        <Send className="size-4" />
                        Request my consultation
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-astrology-cream/45">
                    Or WhatsApp it instead —{" "}
                    <a
                      href={waDirect}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-astrology-gold underline underline-offset-4"
                    >
                      {WHATSAPP_DISPLAY}
                    </a>
                  </p>
                </div>
              </form>
            )}
          </motion.div>

          <motion.div {...fadeUp} className="space-y-6">
            <div className="rounded-3xl border border-astrology-gold/20 bg-astrology-gold/[0.04] p-6">
              <p className="text-xs font-semibold tracking-[0.25em] text-astrology-gold/80 uppercase">
                What happens next
              </p>
              <ol className="mt-5 space-y-6">
                {PROCESS_STEPS.map((step, i) => (
                  <li key={step.title} className="relative flex gap-4">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-astrology-gold/40 bg-astrology-gold/10 font-serif text-sm text-astrology-gold">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-medium text-astrology-cream">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-astrology-cream/60">
                        {step.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-3xl border border-astrology-gold/20 bg-astrology-gold/[0.04] p-6">
              <p className="text-xs font-semibold tracking-[0.25em] text-astrology-gold/80 uppercase">
                Before you write
              </p>
              <ul className="mt-4 space-y-4">
                {REASSURANCES.map((r) => (
                  <li key={r.title} className="flex gap-3">
                    <r.icon className="mt-0.5 size-4 shrink-0 text-astrology-gold/80" />
                    <div>
                      <p className="text-sm font-medium text-astrology-cream/90">
                        {r.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-astrology-cream/55">
                        {r.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <a
                href={waDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-medium text-[#0b2e18] transition-colors hover:bg-[#25D366]/90"
              >
                <Phone className="size-4" />
                WhatsApp {WHATSAPP_DISPLAY}
              </a>
            </div>

            <div className="rounded-3xl border border-astrology-gold/20 bg-astrology-gold/[0.04] p-6">
              <p className="text-xs font-semibold tracking-[0.25em] text-astrology-gold/80 uppercase">
                At the chamber
              </p>
              <p className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed text-astrology-cream/75">
                <MapPin className="mt-0.5 size-4 shrink-0 text-astrology-gold/80" />
                <span>
                  4/57, Gandhi Colony, Netaji Nagar,
                  <br />
                  Kolkata, West Bengal 700092
                </span>
              </p>
              <p className="mt-3 flex items-start gap-2.5 text-sm leading-relaxed text-astrology-cream/75">
                <Clock className="mt-0.5 size-4 shrink-0 text-astrology-gold/80" />
                <span>
                  In person: {CONSULT_HOURS.chamber}
                  <span className="mt-0.5 block text-xs text-astrology-cream/50">
                    {CONSULT_HOURS.chamberClosed}
                  </span>
                </span>
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={GOOGLE_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-astrology-gold/30 px-4 py-2 text-xs text-astrology-cream/80 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
                >
                  <Navigation className="size-3.5" /> Get directions
                </a>
                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-astrology-gold/30 px-4 py-2 text-xs text-astrology-cream/80 transition-colors hover:border-astrology-gold/60 hover:text-astrology-gold"
                >
                  <Star className="size-3.5" /> Write a review
                </a>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-3xl border border-astrology-gold/15 bg-gradient-to-br from-[#1d1440] to-[#160e33] p-6">
              <Sparkles className="size-5 shrink-0 text-astrology-gold" />
              <p className="text-xs leading-relaxed text-astrology-cream/65">
                Not sure which reading suits you? Send your question on WhatsApp
                — Sutapa ji will suggest the right sitting, even if it is the
                shorter one.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
