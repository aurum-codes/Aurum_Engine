import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, CreditCard, Wallet, Smartphone, Plane } from "lucide-react";
import { useAurumStore } from "@/store/aurum";
import { peekPrice, formatMoney } from "@/lib/aurum-engine";
import { useAuthStore } from "@/store/auth";
import { toast } from "sonner";

export const CartDrawer = () => {
  const {
    cartOpen, setCartOpen, passengers, removePassenger, grandTotal,
    paymentMethod, setPayment, finalize, setStep, flights,
  } = useAurumStore();
  const { currentUser, setAuthOpen, saveBooking } = useAuthStore();

  const total = grandTotal();
  const user = currentUser();

  const payLabel =
    paymentMethod === "card" ? "Credit/Debit Card" :
    paymentMethod === "paypal" ? "PayPal" : "UPI / Net Banking";

  const checkout = () => {
    if (passengers.length === 0) {
      toast.error("Your itinerary is empty.");
      return;
    }
    if (!user) {
      toast.error("Please sign in to complete your booking.");
      setAuthOpen("login");
      return;
    }
    const ref =
      "AUR-" +
      Math.random().toString(36).slice(2, 8).toUpperCase() +
      "-" +
      Math.random().toString(36).slice(2, 5).toUpperCase();

    saveBooking({
      id: crypto.randomUUID(),
      ref,
      createdAt: new Date().toISOString(),
      total,
      paymentMethod: payLabel,
      passengers: passengers.map((p) => {
        const f = flights.find((x) => x.id === p.flightId);
        return {
          name: p.name,
          cabin: p.cabin,
          flightNumber: f?.flightNumber ?? "—",
          airlineName: f?.airlineName ?? "—",
          origin: f?.origin ?? "—",
          destination: f?.destination ?? "—",
          departureLocal: f?.departureLocal ?? "—",
          arrivalLocal: f?.arrivalLocal ?? "—",
          date: f?.date ?? "",
          price: peekPrice(p.basePrice, p.cabin),
        };
      }),
    });

    finalize(ref);
    setCartOpen(false);
    toast.success("Payment successful. Boarding passes ready.");
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40"
          />
          <motion.aside
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 220 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md z-50 glass-strong border-l border-gold-soft shadow-deep flex flex-col"
          >
            <div className="flex items-center justify-between p-6 border-b border-gold-soft">
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-gold">Aurum</div>
                <div className="font-display text-2xl">Your Itinerary</div>
              </div>
              <button
                onClick={() => setCartOpen(false)}
                className="h-9 w-9 rounded-full glass border-gold-soft text-gold grid place-items-center hover:bg-gold/10 transition"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {passengers.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">
                  <Plane className="h-12 w-12 mx-auto mb-4 text-gold/40" />
                  Your itinerary is empty.
                  <div className="text-xs mt-2">Search a route to get started.</div>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {passengers.map((p) => {
                    const total = peekPrice(p.basePrice, p.cabin);
                    return (
                      <motion.div
                        key={p.id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="glass rounded-2xl p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-display text-lg truncate">{p.name}</div>
                            <div className="text-xs text-muted-foreground truncate">{p.flightInfo}</div>
                            <div className="mt-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full border border-gold-soft text-gold">
                              {p.cabin === "economy" ? "Economy" : "Business"}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-display text-xl text-gold">{formatMoney(total)}</div>
                            <button
                              onClick={() => removePassenger(p.id)}
                              className="mt-1 text-muted-foreground hover:text-destructive transition"
                              aria-label="Remove"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {passengers.length > 0 && (
              <div className="p-6 border-t border-gold-soft space-y-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2">Payment</div>
                  <div className="grid grid-cols-3 gap-2">
                    <PayBtn active={paymentMethod === "card"} onClick={() => setPayment("card")} icon={<CreditCard className="h-4 w-4" />} label="Card" />
                    <PayBtn active={paymentMethod === "paypal"} onClick={() => setPayment("paypal")} icon={<Wallet className="h-4 w-4" />} label="PayPal" />
                    <PayBtn active={paymentMethod === "upi"} onClick={() => setPayment("upi")} icon={<Smartphone className="h-4 w-4" />} label="UPI" />
                  </div>
                </div>

                <div className="flex items-end justify-between">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">Grand Total</span>
                  <motion.span
                    key={total}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-display text-3xl text-gradient-gold"
                  >
                    {formatMoney(total)}
                  </motion.span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => { setCartOpen(false); setStep("search"); }}
                    className="flex-1 h-12 rounded-xl glass border-gold-soft text-gold hover:bg-gold/10 transition"
                  >
                    Add another
                  </button>
                  <button
                    onClick={checkout}
                    className="flex-[2] h-12 rounded-xl bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:shadow-[0_0_40px_hsl(46_65%_52%/0.5)] transition-all"
                  >
                    {user ? "Confirm & Pay" : "Sign in to Checkout"}
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

const PayBtn = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    className={`h-12 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] tracking-wide border transition ${
      active ? "border-gold bg-gradient-gold-soft text-gold" : "border-gold-soft/40 text-muted-foreground hover:text-gold hover:border-gold-soft"
    }`}
  >
    {icon}
    {label}
  </button>
);
