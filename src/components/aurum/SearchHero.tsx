import { motion } from "framer-motion";
import { ArrowRight, Calendar as CalendarIcon, Sparkles, Users } from "lucide-react";
import { useState } from "react";
import { useAurumStore } from "@/store/aurum";
import { findFlights } from "@/lib/aurum-engine";
import { toast } from "sonner";
import { AirportPicker } from "./AirportPicker";

const todayISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1); // default tomorrow
  return d.toISOString().slice(0, 10);
};

export const SearchHero = () => {
  const { setSearch, setFlights, setStep, setPassengerCount, passengerCount } = useAurumStore();
  const [origin, setOrigin] = useState("");
  const [dest, setDest] = useState("");
  const [date, setDate] = useState(todayISO());
  const [loading, setLoading] = useState(false);

  const search = async () => {
    if (!origin || !dest) {
      toast.error("Please pick a departure and destination airport.");
      return;
    }
    if (origin === dest) {
      toast.error("Departure and destination must be different.");
      return;
    }
    if (!date) {
      toast.error("Please choose a travel date.");
      return;
    }
    setLoading(true);
    setSearch(origin, dest, date);
    setStep("results");
    await new Promise((r) => setTimeout(r, 1100));
    setFlights(findFlights(origin, dest, date));
    setLoading(false);
  };

  return (
    <section className="relative pt-16 pb-24 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-gradient-gold opacity-[0.08] blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-gold/10 blur-3xl" />
      </div>

      <div className="container max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-gold-soft text-xs tracking-[0.25em] uppercase text-gold mb-8">
            <Sparkles className="h-3 w-3" />
            7,000+ airports · Members-only fares
          </div>
          <h1 className="font-display text-6xl md:text-8xl leading-[0.95] mb-6">
            Travel, <span className="text-gradient-gold italic">reimagined.</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Every IATA airport in the world, with exact local departure and arrival times. Begin your Aurum journey below.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-14 glass-strong rounded-3xl p-3 md:p-4 shadow-deep"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AirportPicker label="From" value={origin} onChange={setOrigin} placeholder="City or IATA code" />
            <AirportPicker label="To" value={dest} onChange={setDest} placeholder="City or IATA code" />
          </div>

          <div className="mt-3 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3">
            <label className="flex items-center gap-3 h-16 px-5 rounded-2xl bg-input/40 border border-transparent focus-within:border-gold-soft transition">
              <CalendarIcon className="h-4 w-4 text-gold/80" />
              <div className="flex-1">
                <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Departure</div>
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-transparent outline-none text-foreground text-base [color-scheme:dark]"
                />
              </div>
            </label>
            <label className="flex items-center gap-3 h-16 px-5 rounded-2xl bg-input/40 border border-transparent focus-within:border-gold-soft transition">
              <Users className="h-4 w-4 text-gold/80" />
              <div className="flex-1">
                <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Passengers</div>
                <select
                  value={passengerCount}
                  onChange={(e) => setPassengerCount(Number(e.target.value))}
                  className="w-full bg-transparent outline-none text-foreground text-base"
                >
                  {Array.from({ length: 9 }).map((_, i) => (
                    <option key={i + 1} value={i + 1} className="bg-background">
                      {i + 1} {i === 0 ? "traveler" : "travelers"}
                    </option>
                  ))}
                </select>
              </div>
            </label>
            <button
              onClick={search}
              disabled={loading}
              className="h-16 px-8 rounded-2xl bg-gradient-gold text-primary-foreground font-semibold tracking-wide shadow-gold hover:shadow-[0_0_50px_hsl(46_65%_52%/0.5)] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? "Searching…" : "Search Skies"}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </motion.div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
          <span className="opacity-70">Try:</span>
          {[
            ["JFK", "NRT"],
            ["LHR", "DXB"],
            ["CDG", "SIN"],
            ["LAX", "SYD"],
          ].map(([a, b]) => (
            <button
              key={a + b}
              onClick={() => { setOrigin(a); setDest(b); }}
              className="px-3 py-1 rounded-full border border-gold-soft hover:bg-gold/10 hover:text-gold transition-colors font-mono tracking-widest"
            >
              {a} → {b}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
