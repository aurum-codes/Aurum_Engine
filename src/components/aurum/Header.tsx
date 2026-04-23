import { motion } from "framer-motion";
import { useAurumStore } from "@/store/aurum";
import { CartButton } from "./CartButton";
import { AccountMenu } from "./AccountMenu";
import aurumLogo from "@/assets/aurum-logo.jpg";

export const Header = () => {
  const reset = useAurumStore((s) => s.resetAll);
  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-background/60 border-b border-gold-soft">
      <div className="container flex items-center justify-between h-20">
        <button
          onClick={reset}
          className="flex items-center gap-3 group"
          aria-label="Aurum home"
        >
          <motion.div
            whileHover={{ rotate: -8, scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="h-11 w-11 rounded-full overflow-hidden shadow-gold ring-1 ring-gold-soft bg-black"
          >
            <img src={aurumLogo} alt="Aurum" className="h-full w-full object-cover" />
          </motion.div>
          <div className="leading-tight text-left">
            <div className="font-display text-2xl tracking-wide text-gradient-gold">Aurum</div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              Private Skies
            </div>
          </div>
        </button>

        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a className="hover:text-gold transition-colors" href="#fleet">Fleet</a>
          <a className="hover:text-gold transition-colors" href="#concierge">Concierge</a>
          <a className="hover:text-gold transition-colors" href="#about">About</a>
        </nav>

        <div className="flex items-center gap-2">
          <CartButton />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
};
