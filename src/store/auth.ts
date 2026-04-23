import { create } from "zustand";
import { persist } from "zustand/middleware";
import { hashPassword, verifyPassword } from "@/lib/password";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface SavedBooking {
  id: string;
  ref: string;
  createdAt: string;
  total: number;
  paymentMethod: string;
  passengers: {
    name: string;
    cabin: "economy" | "business";
    flightNumber: string;
    airlineName: string;
    origin: string;
    destination: string;
    departureLocal: string;
    arrivalLocal: string;
    date: string;
    price: number;
  }[];
}

interface StoredAccount {
  // PBKDF2 hash string: pbkdf2$iters$saltHex$hashHex. Plaintext is never stored.
  passwordHash: string;
  user: User;
  bookings: SavedBooking[];
}

interface AuthState {
  accounts: Record<string, StoredAccount>;
  currentUserId: string | null;
  authOpen: false | "login" | "signup";

  setAuthOpen: (v: AuthState["authOpen"]) => void;
  signup: (email: string, password: string, name: string) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  currentUser: () => User | null;
  saveBooking: (b: SavedBooking) => void;
  myBookings: () => SavedBooking[];
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accounts: {},
      currentUserId: null,
      authOpen: false,

      setAuthOpen: (v) => set({ authOpen: v }),

      signup: async (email, password, name) => {
        const key = email.trim().toLowerCase();
        if (!key || !password || !name.trim()) return { ok: false, error: "All fields are required." };
        if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };
        const accounts = { ...get().accounts };
        if (accounts[key]) return { ok: false, error: "An account already exists for this email." };
        const passwordHash = await hashPassword(password);
        const user: User = {
          id: crypto.randomUUID(),
          email: key,
          name: name.trim(),
          createdAt: new Date().toISOString(),
        };
        accounts[key] = { passwordHash, user, bookings: [] };
        set({ accounts, currentUserId: user.id, authOpen: false });
        return { ok: true };
      },

      login: async (email, password) => {
        const key = email.trim().toLowerCase();
        const acc = get().accounts[key];
        if (!acc) return { ok: false, error: "No account found for this email." };
        const ok = await verifyPassword(password, acc.passwordHash);
        if (!ok) return { ok: false, error: "Incorrect password." };
        set({ currentUserId: acc.user.id, authOpen: false });
        return { ok: true };
      },

      logout: () => set({ currentUserId: null }),

      currentUser: () => {
        const id = get().currentUserId;
        if (!id) return null;
        for (const acc of Object.values(get().accounts)) {
          if (acc.user.id === id) return acc.user;
        }
        return null;
      },

      saveBooking: (b) => {
        const id = get().currentUserId;
        if (!id) return;
        const accounts = { ...get().accounts };
        for (const k of Object.keys(accounts)) {
          if (accounts[k].user.id === id) {
            accounts[k] = { ...accounts[k], bookings: [b, ...accounts[k].bookings] };
            break;
          }
        }
        set({ accounts });
      },

      myBookings: () => {
        const id = get().currentUserId;
        if (!id) return [];
        for (const acc of Object.values(get().accounts)) {
          if (acc.user.id === id) return acc.bookings;
        }
        return [];
      },
    }),
    {
      name: "aurum-auth",
      version: 2,
      // Only the password HASH is persisted — plaintext is never written to storage.
      partialize: (s) => ({ accounts: s.accounts, currentUserId: s.currentUserId }),
      migrate: (persisted: unknown, version) => {
        // v1 stored { password: string }. Drop any legacy plaintext credentials —
        // affected users will need to sign up again. This is intentional to
        // guarantee no plaintext password ever remains in storage.
        if (!persisted || typeof persisted !== "object") return persisted as AuthState;
        if (version < 2) {
          const p = persisted as { accounts?: Record<string, { password?: string; passwordHash?: string; user: User; bookings: SavedBooking[] }>; currentUserId?: string | null };
          const cleaned: Record<string, StoredAccount> = {};
          for (const [k, acc] of Object.entries(p.accounts ?? {})) {
            if (acc.passwordHash) {
              cleaned[k] = { passwordHash: acc.passwordHash, user: acc.user, bookings: acc.bookings ?? [] };
            }
            // legacy plaintext entries are dropped
          }
          return { accounts: cleaned, currentUserId: null } as Partial<AuthState> as AuthState;
        }
        return persisted as AuthState;
      },
    }
  )
);
