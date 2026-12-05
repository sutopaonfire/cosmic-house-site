import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { LogOut, MessageCircle, Sparkles, Star, Users } from "lucide-react";
import { useNavigate } from "react-router";
import { SERVICES, buildWhatsAppLink } from "@/lib/site";

const STATUS_STYLES: Record<string, string> = {
  new: "border-astrology-gold/40 bg-astrology-gold/15 text-astrology-gold",
  contacted: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  scheduled: "border-violet-400/40 bg-violet-400/10 text-violet-300",
  done: "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
  cancelled: "border-red-400/40 bg-red-400/10 text-red-300",
};

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const bookings = useQuery(api.bookings.listBookings, {});

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <main className="min-h-screen bg-astrology-night px-6 py-10 text-astrology-cream">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-astrology-gold/80">
              <Sparkles className="size-4" /> Cosmic House · studio view
            </p>
            <h1 className="mt-1 font-serif text-3xl tracking-tight">
              Booking requests
            </h1>
          </div>
          <Button
            type="button"
            variant="outline"
            className="cursor-pointer gap-2 self-start border-astrology-gold/30 bg-transparent text-astrology-cream/80 hover:bg-astrology-gold/10 hover:text-astrology-gold"
            onClick={handleSignOut}
          >
            <LogOut className="size-4" />
            Sign out
          </Button>
        </header>

        <Card className="border-astrology-gold/20 bg-astrology-gold/[0.04] text-astrology-cream">
          <CardHeader>
            <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-astrology-gold/10 text-astrology-gold">
              <Users className="size-5" />
            </div>
            <CardTitle className="font-serif">
              {bookings?.length ?? "…"} request
              {bookings && bookings.length !== 1 ? "s" : ""} received
            </CardTitle>
            <CardDescription className="text-astrology-cream/60">
              Every request from the Book page lands here, newest first. Reach
              each client on WhatsApp with one tap.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {bookings === undefined && (
              <p className="text-sm text-astrology-cream/50">
                Reading the ledger…
              </p>
            )}
            {bookings?.length === 0 && (
              <p className="text-sm text-astrology-cream/50">
                No requests yet. They will appear here the moment a visitor
                submits their birth details.
              </p>
            )}
            {bookings?.map((b) => {
              const service = SERVICES.find((s) => s.id === b.service);
              return (
                <div
                  key={b._id}
                  className="flex flex-col gap-3 rounded-xl border border-astrology-gold/15 bg-astrology-night/50 p-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-astrology-cream">
                        {b.name}
                      </p>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] tracking-wide uppercase ${
                          STATUS_STYLES[b.status] ?? STATUS_STYLES.new
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-astrology-cream/60">
                      Born {b.dob} at {b.tob} · {b.birthPlace}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-astrology-gold/85">
                      <Star className="size-3 fill-current" />
                      {service?.name ?? b.service} · {service?.price ?? ""}
                    </p>
                    <p className="mt-1 text-xs text-astrology-cream/60">
                      {b.phone}
                      {b.notes ? ` · “${b.notes}”` : ""}
                    </p>
                  </div>
                  <a
                    href={buildWhatsAppLink(
                      `Namaste ${b.name}, this is Sutapa Das from Cosmic House. I have received your booking request for ${
                        service?.name ?? "a consultation"
                      }.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-2 rounded-full border-[#25D366]/40 bg-transparent text-[#25D366] hover:bg-[#25D366]/10"
                    >
                      <MessageCircle className="size-3.5" /> WhatsApp
                    </Button>
                  </a>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Badge variant="outline" className="self-center border-astrology-gold/25 text-astrology-cream/50">
          ॐ Signed in as {user?.name ?? user?.email ?? "studio"}
        </Badge>
      </div>
    </main>
  );
}
