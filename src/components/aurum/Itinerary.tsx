import { motion } from "framer-motion";
import { Plane, Printer, Plus, QrCode } from "lucide-react";
import { useAurumStore, cabinLabel } from "@/store/aurum";
import { peekPrice, formatMoney } from "@/lib/aurum-engine";
import { useAurumStore as useStore } from "@/store/aurum";

export const Itinerary = () => {
  const { passengers, grandTotal, paymentMethod, bookingRef, resetAll, flights } = useAurumStore();
  const total = grandTotal();
  const flightById = (id: string) => flights.find((f) => f.id === id);

  const payLabel = paymentMethod === "card" ? "Credit/Debit Card" : paymentMethod === "paypal" ? "PayPal" : "UPI / Net Banking";

  return (
    <section className="container max-w-5xl py-12">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12 no-print">
        <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">Booking Confirmed</div>
        <h2 className="font-display text-5xl md:text-6xl">Bon voyage, <span className="text-gradient-gold italic">traveler.</span></h2>
        <p className="text-muted-foreground mt-3">
          Reference <span className="text-gold">{bookingRef}</span> · Paid via {payLabel}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => window.print()}
            className="h-11 px-5 rounded-full glass border-gold-soft text-gold hover:bg-gold/10 transition flex items-center gap-2"
          >
            <Printer className="h-4 w-4" /> Print boarding passes
          </button>
          <button
            onClick={resetAll}
            className="h-11 px-5 rounded-full bg-gradient-gold text-primary-foreground font-semibold shadow-gold flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> New booking
          </button>
        </div>
      </motion.div>

      <div className="space-y-6">
        {passengers.map((p, i) => {
          const f = flightById(p.flightId);
          const price = peekPrice(p.basePrice, p.cabin);
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="print-pass"
            >
              <BoardingPass passenger={p} price={price} flight={f} bookingRef={bookingRef ?? ""} />
            </motion.div>
          );
        })}
      </div>

      <div className="mt-10 glass-strong rounded-3xl p-6 flex items-center justify-between no-print">
        <div className="text-sm text-muted-foreground">Total charged · {payLabel}</div>
        <div className="font-display text-3xl text-gradient-gold">{formatMoney(total)}</div>
      </div>
    </section>
  );
};

const BoardingPass = ({
  passenger, price, flight, bookingRef,
}: {
  passenger: ReturnType<typeof useStore.getState>["passengers"][number];
  price: number;
  flight: ReturnType<typeof useStore.getState>["flights"][number] | undefined;
  bookingRef: string;
}) => {
  const seat = `${Math.floor(Math.random() * 30) + 1}${["A", "B", "C", "D", "E", "F"][Math.floor(Math.random() * 6)]}`;
  const gate = `${["A", "B", "C", "D"][Math.floor(Math.random() * 4)]}${Math.floor(Math.random() * 30) + 1}`;
  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_280px] glass-strong rounded-3xl overflow-hidden border-gold-soft shadow-deep">
      {/* Main */}
      <div className="p-8 relative">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none">
          <Plane className="h-full w-full" />
        </div>
        <div className="relative">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-gradient-gold grid place-items-center"><Plane className="h-4 w-4 text-primary-foreground" /></div>
              <div>
                <div className="font-display text-lg leading-none text-gradient-gold">Aurum</div>
                <div className="text-[9px] uppercase tracking-[0.3em] text-muted-foreground">Boarding Pass</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Class</div>
              <div className="text-gold font-medium">{cabinLabel(passenger.cabin)}</div>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4 mb-8">
            <div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">From</div>
              <div className="font-display text-5xl">{flight?.origin.slice(0, 3).toUpperCase() ?? "—"}</div>
              <div className="text-xs text-muted-foreground">{flight?.origin}</div>
            </div>
            <div className="text-gold pb-2"><Plane className="h-5 w-5" /></div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">To</div>
              <div className="font-display text-5xl">{flight?.destination.slice(0, 3).toUpperCase() ?? "—"}</div>
              <div className="text-xs text-muted-foreground">{flight?.destination}</div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 text-sm">
            <Field label="Passenger" value={passenger.name} />
            <Field label="Flight" value={flight?.flightNumber ?? "—"} />
            <Field label="Depart" value={flight?.departureLocal ?? "—"} />
            <Field label="Arrive" value={flight?.arrivalLocal ?? "—"} />
          </div>
        </div>
      </div>

      {/* Perforation */}
      <div className="hidden md:block w-px bg-gradient-to-b from-transparent via-gold-soft to-transparent ticket-perforation" />

      {/* Stub */}
      <div className="p-6 bg-gradient-gold-soft border-t md:border-t-0 md:border-l border-gold-soft flex flex-col justify-between">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Field label="Seat" value={seat} accent />
          <Field label="Gate" value={gate} accent />
          <Field label="Boarding" value={flight ? minusMin(flight.departureLocal, 30) : "—"} accent />
          <Field label="Group" value={passenger.cabin === "business" ? "1" : "3"} accent />
        </div>
        <div className="mt-6 flex items-end justify-between">
          <div>
            <div className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">Ref</div>
            <div className="font-mono text-xs text-gold tracking-widest">{bookingRef}</div>
            <div className="font-display text-xl text-gradient-gold mt-1">{formatMoney(price)}</div>
          </div>
          <div className="h-16 w-16 rounded-lg bg-background grid place-items-center border border-gold-soft text-gold">
            <QrCode className="h-12 w-12" />
          </div>
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, value, accent }: { label: string; value: string; accent?: boolean }) => (
  <div>
    <div className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">{label}</div>
    <div className={`font-medium ${accent ? "text-gold font-display text-lg" : ""}`}>{value}</div>
  </div>
);

function minusMin(hhmm: string, mins: number) {
  const [h, m] = hhmm.split(":").map(Number);
  const total = (h * 60 + m - mins + 24 * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
