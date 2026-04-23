import { motion } from "framer-motion";
import { ArrowLeft, Plane, BookMarked } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useAurumStore } from "@/store/aurum";
import { formatMoney } from "@/lib/aurum-engine";

export const MyBookings = () => {
  const { currentUser, myBookings } = useAuthStore();
  const setStep = useAurumStore((s) => s.setStep);
  const user = currentUser();
  const bookings = myBookings();

  if (!user) {
    return (
      <div className="container py-20 text-center text-muted-foreground">
        Sign in to view your bookings.
      </div>
    );
  }

  return (
    <section className="container max-w-5xl py-12">
      <button
        onClick={() => setStep("search")}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold transition mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to search
      </button>

      <div className="mb-10">
        <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Member Vault</div>
        <h2 className="font-display text-4xl md:text-5xl">
          Your <span className="text-gradient-gold italic">journeys.</span>
        </h2>
      </div>

      {bookings.length === 0 ? (
        <div className="glass rounded-3xl p-16 text-center text-muted-foreground">
          <BookMarked className="h-12 w-12 mx-auto mb-4 text-gold/40" />
          No bookings yet. Your future itineraries will appear here.
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-strong rounded-3xl p-6 border-gold-soft"
            >
              <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Reference</div>
                  <div className="font-mono text-gold tracking-widest">{b.ref}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Total · {b.paymentMethod}</div>
                  <div className="font-display text-2xl text-gradient-gold">{formatMoney(b.total)}</div>
                </div>
              </div>
              <div className="space-y-2">
                {b.passengers.map((p, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm flex-wrap gap-2 py-2 border-t border-gold-soft/20 first:border-t-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <Plane className="h-3.5 w-3.5 text-gold/60 shrink-0" />
                      <div className="truncate">
                        <span className="text-foreground">{p.name}</span>
                        <span className="text-muted-foreground"> · {p.cabin === "economy" ? "Economy" : "Business"} · {p.airlineName} {p.flightNumber}</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <span className="text-gold font-mono">{p.origin}</span> {p.departureLocal}
                      <span className="mx-2">→</span>
                      <span className="text-gold font-mono">{p.destination}</span> {p.arrivalLocal}
                      <span className="mx-2">·</span>
                      {p.date}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
};
