import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Minus, Plus, User, Check, ArrowLeft, ArrowRight, Briefcase, Crown } from "lucide-react";
import { useAurumStore } from "@/store/aurum";
import { peekEconomy, peekBusiness, formatMoney, type CabinClass } from "@/lib/aurum-engine";
import { toast } from "sonner";

interface Draft {
  id: string;
  name: string;
  cabin: CabinClass;
}

export const PassengerForm = () => {
  const { selectedFlight, passengerCount, setPassengerCount, addPassenger, setStep, setCartOpen } = useAurumStore();
  const flight = selectedFlight();

  const [drafts, setDrafts] = useState<Draft[]>([]);

  useEffect(() => {
    setDrafts((prev) => {
      const next: Draft[] = [];
      for (let i = 0; i < passengerCount; i++) {
        next.push(prev[i] ?? { id: crypto.randomUUID(), name: "", cabin: "economy" });
      }
      return next;
    });
  }, [passengerCount]);

  if (!flight) {
    return (
      <div className="container py-20 text-center text-muted-foreground">
        No flight selected.
        <button onClick={() => setStep("results")} className="block mx-auto mt-4 text-gold underline">
          Back to results
        </button>
      </div>
    );
  }

  const eco = peekEconomy(flight.basePrice);
  const bus = peekBusiness(flight.basePrice);

  const subtotal = drafts.reduce(
    (sum, d) => sum + (d.cabin === "economy" ? eco : bus),
    0
  );

  const updateDraft = (id: string, patch: Partial<Draft>) =>
    setDrafts((d) => d.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const confirm = () => {
    const invalid = drafts.find((d) => !d.name.trim());
    if (invalid) {
      toast.error("Please enter a name for every passenger.");
      return;
    }
    const flightInfo = `${flight.flightNumber} (${flight.origin} → ${flight.destination})`;
    drafts.forEach((d) =>
      addPassenger({
        name: d.name.trim(),
        cabin: d.cabin,
        flightId: flight.id,
        basePrice: flight.basePrice,
        flightInfo,
      })
    );
    toast.success(`${drafts.length} ticket${drafts.length > 1 ? "s" : ""} added to your itinerary.`);
    setCartOpen(true);
  };

  return (
    <section className="container max-w-5xl py-12">
      <button
        onClick={() => setStep("results")}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-gold transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to flights
      </button>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
        <div>
          <div className="mb-8">
            <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Customize Journey</div>
            <h2 className="font-display text-4xl md:text-5xl">
              {flight.airlineName} <span className="text-muted-foreground">·</span>{" "}
              <span className="text-gradient-gold italic">{flight.flightNumber}</span>
            </h2>
            <p className="text-muted-foreground mt-2">
              <span className="font-mono text-gold">{flight.origin}</span> {flight.departureLocal}
              <span className="mx-2">→</span>
              <span className="font-mono text-gold">{flight.destination}</span> {flight.arrivalLocal}
              <span className="mx-2 opacity-50">·</span>
              {flight.aircraft}
            </p>
          </div>

          {/* Passenger counter */}
          <div className="glass rounded-2xl p-5 flex items-center justify-between mb-6">
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Passengers</div>
              <div className="font-display text-2xl">{passengerCount} traveling</div>
            </div>
            <div className="flex items-center gap-3">
              <CounterBtn onClick={() => setPassengerCount(passengerCount - 1)} disabled={passengerCount <= 1}>
                <Minus className="h-4 w-4" />
              </CounterBtn>
              <div className="w-8 text-center font-display text-2xl">{passengerCount}</div>
              <CounterBtn onClick={() => setPassengerCount(passengerCount + 1)} disabled={passengerCount >= 9}>
                <Plus className="h-4 w-4" />
              </CounterBtn>
            </div>
          </div>

          {/* Passenger cards */}
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {drafts.map((d, i) => (
                <motion.div
                  key={d.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3 }}
                  className="glass rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-gradient-gold-soft border border-gold-soft text-gold grid place-items-center text-sm font-semibold">
                        {i + 1}
                      </div>
                      <div className="font-display text-xl">Passenger {i + 1}</div>
                    </div>
                    <div className="text-sm text-gold">
                      {formatMoney(d.cabin === "economy" ? eco : bus)}
                    </div>
                  </div>

                  <label className="block mb-4">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Full name</span>
                    <div className="mt-1.5 flex items-center gap-2 h-12 px-4 rounded-xl bg-input/50 border border-transparent focus-within:border-gold-soft transition">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <input
                        value={d.name}
                        onChange={(e) => updateDraft(d.id, { name: e.target.value })}
                        placeholder="As shown on passport"
                        className="flex-1 bg-transparent outline-none"
                      />
                    </div>
                  </label>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <CabinOption
                      active={d.cabin === "economy"}
                      onClick={() => updateDraft(d.id, { cabin: "economy" })}
                      icon={<Briefcase className="h-4 w-4" />}
                      title="Economy"
                      sub="Includes baggage"
                      price={eco}
                    />
                    <CabinOption
                      active={d.cabin === "business"}
                      onClick={() => updateDraft(d.id, { cabin: "business" })}
                      icon={<Crown className="h-4 w-4" />}
                      title="Business"
                      sub="Lounge + lie-flat"
                      price={bus}
                    />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Sticky summary */}
        <aside className="lg:sticky lg:top-28 glass-strong rounded-3xl p-6 shadow-deep">
          <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Live Preview</div>
          <h3 className="font-display text-2xl mb-5">Selection Total</h3>

          <div className="space-y-3 mb-6">
            {drafts.map((d, i) => (
              <div key={d.id} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  P{i + 1} · {d.cabin === "economy" ? "Economy" : "Business"}
                </span>
                <span className="text-foreground">{formatMoney(d.cabin === "economy" ? eco : bus)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-gold-soft pt-4 flex items-end justify-between mb-6">
            <span className="text-xs uppercase tracking-widest text-muted-foreground">Subtotal</span>
            <motion.span
              key={subtotal}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-3xl text-gradient-gold"
            >
              {formatMoney(subtotal)}
            </motion.span>
          </div>

          <button
            onClick={confirm}
            className="w-full h-14 rounded-2xl bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:shadow-[0_0_50px_hsl(46_65%_52%/0.5)] transition-all flex items-center justify-center gap-2"
          >
            Add to Itinerary <ArrowRight className="h-4 w-4" />
          </button>
        </aside>
      </div>
    </section>
  );
};

const CounterBtn = ({ children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    {...rest}
    className="h-10 w-10 rounded-full glass border-gold-soft text-gold disabled:opacity-30 hover:bg-gold/10 transition-colors grid place-items-center"
  >
    {children}
  </button>
);

const CabinOption = ({
  active, onClick, icon, title, sub, price,
}: {
  active: boolean; onClick: () => void; icon: React.ReactNode; title: string; sub: string; price: number;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`relative text-left p-4 rounded-xl border transition-all ${
      active
        ? "border-gold bg-gradient-gold-soft shadow-gold"
        : "border-gold-soft/40 bg-secondary/40 hover:border-gold-soft"
    }`}
  >
    <div className="flex items-center gap-2 text-gold mb-1">
      {icon}
      <span className="font-medium">{title}</span>
      {active && <Check className="h-4 w-4 ml-auto" />}
    </div>
    <div className="text-xs text-muted-foreground mb-2">{sub}</div>
    <div className="font-display text-xl">{formatMoney(price)}</div>
  </button>
);
