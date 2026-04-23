import { useAurumStore } from "@/store/aurum";
import { Header } from "@/components/aurum/Header";
import { SearchHero } from "@/components/aurum/SearchHero";
import { FlightResults } from "@/components/aurum/FlightResults";
import { PassengerForm } from "@/components/aurum/PassengerForm";
import { CartDrawer } from "@/components/aurum/CartDrawer";
import { Itinerary } from "@/components/aurum/Itinerary";
import { MyBookings } from "@/components/aurum/MyBookings";
import { AuthDialog } from "@/components/aurum/AuthDialog";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { findFlights } from "@/lib/aurum-engine";

const Index = () => {
  const { step, flights, setFlights, origin, destination, date } = useAurumStore();
  const [loading, setLoading] = useState(false);

  // If user lands on results step (e.g. after refresh) without flights, regenerate.
  useEffect(() => {
    if (step === "results" && flights.length === 0 && origin && destination && date) {
      setLoading(true);
      const t = setTimeout(() => {
        setFlights(findFlights(origin, destination, date));
        setLoading(false);
      }, 1000);
      return () => clearTimeout(t);
    }
  }, [step, flights.length, origin, destination, date, setFlights]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
          >
            {step === "search" && <SearchHero />}
            {step === "results" && <FlightResults flights={flights} loading={loading} />}
            {step === "passengers" && <PassengerForm />}
            {step === "itinerary" && <Itinerary />}
            {step === "bookings" && <MyBookings />}
          </motion.div>
        </AnimatePresence>

        {step === "search" && (
          <>
            <section id="fleet" className="container py-20 scroll-mt-24">
              <div className="max-w-3xl mb-10">
                <div className="text-[11px] uppercase tracking-[0.3em] text-gold mb-3">The Fleet</div>
                <h2 className="font-display text-4xl md:text-5xl text-gradient-gold mb-4">Aircraft, curated.</h2>
                <p className="text-muted-foreground">A meticulously maintained selection of light jets, midsize cabins, and ultra long-range flagships — each appointed for stillness at altitude.</p>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { name: "Citation CJ3+", type: "Light Jet", seats: "6 guests", range: "3,700 km" },
                  { name: "Challenger 350", type: "Super Midsize", seats: "9 guests", range: "5,900 km" },
                  { name: "Gulfstream G650", type: "Ultra Long Range", seats: "14 guests", range: "13,000 km" },
                ].map((a) => (
                  <div key={a.name} className="glass rounded-2xl p-6 border border-gold-soft/30 hover:border-gold/60 transition-colors">
                    <div className="text-xs uppercase tracking-[0.25em] text-gold mb-2">{a.type}</div>
                    <div className="font-display text-2xl mb-4">{a.name}</div>
                    <div className="flex justify-between text-sm text-muted-foreground border-t border-gold-soft/20 pt-4">
                      <span>{a.seats}</span>
                      <span>{a.range}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="concierge" className="container py-20 scroll-mt-24">
              <div className="glass-strong rounded-3xl p-10 md:p-14 border border-gold-soft/30">
                <div className="text-[11px] uppercase tracking-[0.3em] text-gold mb-3">Concierge</div>
                <h2 className="font-display text-4xl md:text-5xl text-gradient-gold mb-4">Beyond the cabin.</h2>
                <p className="text-muted-foreground max-w-2xl mb-8">From tarmac transfers in chauffeured saloons to private dining at altitude — our concierge anticipates the details so you needn't.</p>
                <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {["Ground transfers", "Private dining", "Hotel & villas", "Event access"].map((s) => (
                    <div key={s} className="rounded-xl border border-gold-soft/30 p-4 text-sm">{s}</div>
                  ))}
                </div>
              </div>
            </section>

            <section id="about" className="container py-20 scroll-mt-24">
              <div className="grid md:grid-cols-2 gap-10 items-center">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.3em] text-gold mb-3">About</div>
                  <h2 className="font-display text-4xl md:text-5xl text-gradient-gold mb-4">Crafted in midnight & gold.</h2>
                  <p className="text-muted-foreground mb-4">Aurum is a private aviation atelier — built on a quiet conviction that travel, at its finest, is an act of restoration.</p>
                  <p className="text-muted-foreground">Headquartered between Mumbai and Geneva, we operate a global network of vetted operators across six continents.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { k: "120+", v: "Aircraft" },
                    { k: "6", v: "Continents" },
                    { k: "24/7", v: "Concierge" },
                    { k: "10y", v: "Avg. tenure" },
                  ].map((s) => (
                    <div key={s.v} className="glass rounded-2xl p-6 border border-gold-soft/30 text-center">
                      <div className="font-display text-3xl text-gradient-gold">{s.k}</div>
                      <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground mt-1">{s.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-gold-soft py-8 mt-12 no-print">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div>© 2026 Aurum Private Skies · Crafted in midnight & gold</div>
          <div className="flex gap-6">
            <a className="hover:text-gold transition-colors" href="#">Privacy</a>
            <a className="hover:text-gold transition-colors" href="#">Terms</a>
            <a className="hover:text-gold transition-colors" href="#">Concierge</a>
          </div>
        </div>
      </footer>

      <CartDrawer />
      <AuthDialog />
    </div>
  );
};

export default Index;
