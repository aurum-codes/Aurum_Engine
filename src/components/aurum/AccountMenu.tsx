import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LogIn, LogOut, User as UserIcon, BookMarked } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useAurumStore } from "@/store/aurum";

export const AccountMenu = () => {
  const { currentUser, setAuthOpen, logout, myBookings } = useAuthStore();
  const setStep = useAurumStore((s) => s.setStep);
  const resetAll = useAurumStore((s) => s.resetAll);
  const user = currentUser();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!user) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setAuthOpen("login")}
          className="h-11 px-3 sm:px-4 rounded-full text-muted-foreground hover:text-gold transition flex items-center gap-2"
        >
          <LogIn className="h-4 w-4" />
          <span className="text-sm tracking-wide hidden sm:inline">Sign in</span>
        </button>
        <button
          onClick={() => setAuthOpen("signup")}
          className="h-11 px-4 sm:px-5 rounded-full bg-gradient-gold text-primary-foreground text-sm font-semibold shadow-gold hover:shadow-[0_0_30px_hsl(46_65%_52%/0.5)] transition-all whitespace-nowrap"
        >
          Sign up
        </button>
      </div>
    );
  }

  const initial = user.name.trim().charAt(0).toUpperCase() || "A";
  const bookingCount = myBookings().length;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="h-11 pl-1 pr-4 rounded-full glass border-gold-soft hover:bg-gold/10 transition flex items-center gap-2"
      >
        <span className="h-9 w-9 rounded-full bg-gradient-gold text-primary-foreground grid place-items-center font-semibold">
          {initial}
        </span>
        <span className="text-sm hidden sm:inline text-foreground">{user.name.split(" ")[0]}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-64 glass-strong rounded-2xl border border-gold-soft/30 shadow-deep overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-gold-soft/30">
              <div className="flex items-center gap-2 text-gold text-xs uppercase tracking-widest">
                <UserIcon className="h-3.5 w-3.5" /> Member
              </div>
              <div className="font-display text-lg leading-tight mt-1 truncate">{user.name}</div>
              <div className="text-xs text-muted-foreground truncate">{user.email}</div>
            </div>
            <button
              onClick={() => { setOpen(false); setStep("bookings"); }}
              className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-gold/5 transition"
            >
              <span className="flex items-center gap-2 text-foreground"><BookMarked className="h-4 w-4 text-gold/80" /> My bookings</span>
              {bookingCount > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold/15 text-gold">{bookingCount}</span>
              )}
            </button>
            <button
              onClick={() => { setOpen(false); resetAll(); logout(); }}
              className="w-full flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition border-t border-gold-soft/20"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
