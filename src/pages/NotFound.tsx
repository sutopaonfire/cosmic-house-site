import { motion } from "framer-motion";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-astrology-night text-astrology-cream">
      <SiteHeader />
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative flex flex-1 flex-col items-center justify-center px-4 py-24 text-center"
      >
        <span className="text-5xl text-astrology-gold">✶</span>
        <h1 className="mt-6 font-serif text-4xl">404 — lost among the stars</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-astrology-cream/60">
          This corner of the sky is empty. Let the zodiac wheel guide you back.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            asChild
            className="rounded-full bg-astrology-gold font-medium text-astrology-night hover:bg-astrology-gold/90"
          >
            <Link to="/">Return home</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-full border-astrology-gold/30 bg-transparent text-astrology-cream/80 hover:bg-astrology-gold/10 hover:text-astrology-gold"
          >
            <Link to="/book">Book a consultation</Link>
          </Button>
        </div>
      </motion.main>
      <SiteFooter />
    </div>
  );
}
