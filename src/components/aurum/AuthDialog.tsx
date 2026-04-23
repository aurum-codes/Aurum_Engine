import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { X, Mail, Lock, User as UserIcon, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { useAurumStore } from "@/store/aurum";
import { toast } from "sonner";

export const AuthDialog = () => {
  const { authOpen, setAuthOpen, login, signup } = useAuthStore();
  const resetAll = useAurumStore((s) => s.resetAll);
  const open = authOpen !== false;
  const mode = authOpen || "login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    if (open) { setEmail(""); setPassword(""); setName(""); }
  }, [open, mode]);

  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const result = mode === "login" ? await login(email, password) : await signup(email, password, name);
      if (!result.ok) {
        toast.error(result.error ?? "Something went wrong.");
        return;
      }
      resetAll();
      toast.success(mode === "login" ? "Welcome back to Aurum." : "Your Aurum account is ready.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setAuthOpen(false)}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", damping: 24, stiffness: 240 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 overflow-y-auto pointer-events-none"
          >
            <div className="glass-strong rounded-3xl shadow-deep border border-gold-soft/30 p-6 sm:p-8 relative w-full max-w-[420px] my-auto pointer-events-auto max-h-[calc(100vh-2rem)] overflow-y-auto">
              <button
                onClick={() => setAuthOpen(false)}
                className="absolute top-4 right-4 h-8 w-8 grid place-items-center rounded-full glass border-gold-soft text-gold hover:bg-gold/10 transition"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center mb-6">
                <div className="text-[10px] uppercase tracking-[0.3em] text-gold mb-2">
                  {mode === "login" ? "Member access" : "Join Aurum"}
                </div>
                <h2 className="font-display text-3xl">
                  {mode === "login" ? (
                    <>Welcome <span className="text-gradient-gold italic">back.</span></>
                  ) : (
                    <>Create your <span className="text-gradient-gold italic">passport.</span></>
                  )}
                </h2>
              </div>

              <form
                onSubmit={(e) => { e.preventDefault(); submit(); }}
                className="space-y-3"
              >
                {mode === "signup" && (
                  <Field icon={<UserIcon className="h-4 w-4 text-gold/70" />} label="Full name">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ada Lovelace"
                      className="w-full bg-transparent outline-none"
                    />
                  </Field>
                )}
                <Field icon={<Mail className="h-4 w-4 text-gold/70" />} label="Email">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@aurum.travel"
                    autoComplete="email"
                    className="w-full bg-transparent outline-none"
                  />
                </Field>
                <Field icon={<Lock className="h-4 w-4 text-gold/70" />} label="Password">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    className="w-full bg-transparent outline-none"
                  />
                </Field>

                <button
                  type="submit"
                  className="w-full h-12 rounded-2xl bg-gradient-gold text-primary-foreground font-semibold shadow-gold flex items-center justify-center gap-2 hover:shadow-[0_0_40px_hsl(46_65%_52%/0.5)] transition-all"
                >
                  {mode === "login" ? "Sign in" : "Create account"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="text-center text-xs text-muted-foreground mt-5">
                {mode === "login" ? (
                  <>New to Aurum?{" "}
                    <button onClick={() => setAuthOpen("signup")} className="text-gold hover:underline">Create an account</button>
                  </>
                ) : (
                  <>Already a member?{" "}
                    <button onClick={() => setAuthOpen("login")} className="text-gold hover:underline">Sign in</button>
                  </>
                )}
              </div>
              <div className="text-center text-[10px] text-muted-foreground/60 mt-3 italic">
                Demo mode · accounts stored in this browser only.
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

const Field = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</span>
    <div className="mt-1.5 flex items-center gap-2 h-12 px-4 rounded-xl bg-input/50 border border-transparent focus-within:border-gold-soft transition">
      {icon}
      {children}
    </div>
  </label>
);
