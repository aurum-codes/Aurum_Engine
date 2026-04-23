import { motion } from "framer-motion";
import { Plane, Clock, ArrowRight, Moon } from "lucide-react";
import { useAurumStore } from "@/store/aurum";
import { formatDuration, formatMoney, peekEconomy, peekBusiness, dayOffset, formatLocalDate, type FlightRoute } from "@/lib/aurum-engine";

interface Props {
  flights: FlightRoute[];
  loading: boolean;
}

export const FlightResults = ({ flights, loading }: Props) => {
  const { selectFlight, setStep, origin, destination, date } = useAurumStore();

  const onSelect = (id: string) => {
    selectFlight(id);
    setStep("passengers");
  };

  return (
    <section className="container max-w-5xl py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex items-end justify-between flex-wrap gap-4"
      >
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Available Flights</div>
          <h2 className="font-display text-4xl md:text-5xl">
            <span className="text-foreground font-mono">{origin || "—"}</span>
            <ArrowRight className="inline mx-3 h-7 w-7 text-gold" />
            <span className="text-gradient-gold italic font-mono">{destination || "—"}</span>
          </h2>
          {date && (
            <div className="text-sm text-muted-foreground mt-2">
              Departing {new Date(date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
            </div>
          )}
        </div>
        <div className="text-sm text-muted-foreground">
          {loading ? "Scanning private channels…" : `${flights.length} fares curated`}
        </div>
      </motion.div>

      <div className="space-y-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <FlightSkeleton key={i} />)
          : flights.map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <FlightCard flight={f} onSelect={() => onSelect(f.id)} />
              </motion.div>
            ))}
        {!loading && flights.length === 0 && (
          <div className="glass rounded-2xl p-12 text-center text-muted-foreground">
            No flights found for this route. Try different airports.
          </div>
        )}
      </div>
    </section>
  );
};

const FlightCard = ({ flight, onSelect }: { flight: FlightRoute; onSelect: () => void }) => {
  const eco = peekEconomy(flight.basePrice);
  const bus = peekBusiness(flight.basePrice);
  const overnight = dayOffset(flight);
  return (
    <motion.button
      whileHover={{ y: -4 }}
      onClick={onSelect}
      className="group w-full text-left glass rounded-3xl p-6 md:p-8 border-gold-soft hover:border-gold transition-all hover:shadow-gold relative overflow-hidden"
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-gold-soft pointer-events-none" />

      <div className="relative grid grid-cols-1 md:grid-cols-[1.3fr_2fr_1fr] gap-6 items-center">
        {/* Airline */}
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-gradient-gold-soft border border-gold-soft grid place-items-center text-gold shrink-0">
            <Plane className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-2xl truncate">{flight.airlineName}</div>
            <div className="text-xs text-muted-foreground tracking-widest">{flight.flightNumber}</div>
            <div className="text-[11px] text-muted-foreground/80 mt-0.5 truncate">{flight.aircraft}</div>
          </div>
        </div>

        {/* Route timeline */}
        <div className="flex items-center gap-4">
          <div className="text-center min-w-[72px]">
            <div className="font-display text-3xl">{flight.departureLocal}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest font-mono">{flight.origin}</div>
            <div className="text-[10px] text-muted-foreground/70 mt-0.5">
              {flight.originAirport ? formatLocalDate(flight.departureUtc, flight.originAirport.tz) : ""}
            </div>
          </div>
          <div className="flex-1">
            <div className="relative h-px bg-gold-soft/40">
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 bg-background text-[10px] text-gold uppercase tracking-widest flex items-center gap-1 whitespace-nowrap">
                <Clock className="h-3 w-3" /> {formatDuration(flight.durationMinutes)}
                {flight.stops > 0 && <span className="text-muted-foreground">· {flight.stops} stop</span>}
              </div>
              <div className="absolute -top-1.5 left-0 h-3 w-3 rounded-full bg-gold/60" />
              <div className="absolute -top-1.5 right-0 h-3 w-3 rounded-full bg-gold" />
            </div>
            <div className="text-center text-[10px] text-muted-foreground/70 mt-2">
              {flight.stops === 0 ? "Nonstop" : `${flight.stops} stop`}
            </div>
          </div>
          <div className="text-center min-w-[72px]">
            <div className="font-display text-3xl">
              {flight.arrivalLocal}
              {overnight > 0 && (
                <sup className="ml-1 text-[10px] text-gold align-super inline-flex items-center gap-0.5">
                  <Moon className="h-2.5 w-2.5" />+{overnight}
                </sup>
              )}
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest font-mono">{flight.destination}</div>
            <div className="text-[10px] text-muted-foreground/70 mt-0.5">
              {flight.destinationAirport ? formatLocalDate(flight.arrivalUtc, flight.destinationAirport.tz) : ""}
            </div>
          </div>
        </div>

        {/* Price */}
        <div className="text-right">
          <div className="text-xs text-muted-foreground uppercase tracking-widest">From</div>
          <div className="font-display text-4xl text-gradient-gold">{formatMoney(eco)}</div>
          <div className="text-xs text-muted-foreground">Business {formatMoney(bus)}</div>
          <div className="mt-2 inline-flex items-center gap-1 text-sm text-gold opacity-0 group-hover:opacity-100 transition-opacity">
            Select <ArrowRight className="h-3 w-3" />
          </div>
        </div>
      </div>
    </motion.button>
  );
};

const FlightSkeleton = () => (
  <div className="glass rounded-3xl p-8">
    <div className="grid md:grid-cols-3 gap-6 items-center">
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl shimmer" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-2/3 shimmer rounded" />
          <div className="h-3 w-1/3 shimmer rounded" />
        </div>
      </div>
      <div className="h-6 shimmer rounded" />
      <div className="space-y-2">
        <div className="h-8 shimmer rounded ml-auto w-2/3" />
        <div className="h-3 shimmer rounded ml-auto w-1/2" />
      </div>
    </div>
  </div>
);
