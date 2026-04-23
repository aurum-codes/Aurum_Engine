import { ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAurumStore } from "@/store/aurum";

export const CartButton = () => {
  const passengers = useAurumStore((s) => s.passengers);
  const setOpen = useAurumStore((s) => s.setCartOpen);
  const count = passengers.length;

  return (
    <button
      onClick={() => setOpen(true)}
      className="relative h-11 px-5 rounded-full glass border-gold-soft text-gold hover:shadow-gold transition-shadow flex items-center gap-2"
      aria-label="Open itinerary cart"
    >
      <ShoppingBag className="h-4 w-4" />
      <span className="text-sm tracking-wide">Itinerary</span>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-gradient-gold text-primary-foreground text-[11px] font-semibold grid place-items-center shadow-gold"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
};
