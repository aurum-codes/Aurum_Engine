import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FlightRoute, Passenger, CabinClass } from "@/lib/aurum-engine";
import { peekPrice } from "@/lib/aurum-engine";

export type Step = "search" | "results" | "passengers" | "itinerary" | "bookings";

interface AurumState {
  step: Step;
  origin: string;
  destination: string;
  date: string;
  flights: FlightRoute[];
  selectedFlightId: string | null;
  passengerCount: number;
  passengers: Passenger[];
  cartOpen: boolean;
  paymentMethod: "card" | "paypal" | "upi";
  bookingRef: string | null;

  setStep: (s: Step) => void;
  setSearch: (origin: string, destination: string, date: string) => void;
  setFlights: (f: FlightRoute[]) => void;
  selectFlight: (id: string | null) => void;
  setPassengerCount: (n: number) => void;
  addPassenger: (p: Omit<Passenger, "id">) => void;
  updatePassenger: (id: string, patch: Partial<Passenger>) => void;
  removePassenger: (id: string) => void;
  clearPassengers: () => void;
  setCartOpen: (b: boolean) => void;
  setPayment: (p: "card" | "paypal" | "upi") => void;
  finalize: (ref?: string) => void;
  resetAll: () => void;

  grandTotal: () => number;
  selectedFlight: () => FlightRoute | undefined;
}

export const useAurumStore = create<AurumState>()(
  persist(
    (set, get) => ({
      step: "search",
      origin: "",
      destination: "",
      date: "",
      flights: [],
      selectedFlightId: null,
      passengerCount: 1,
      passengers: [],
      cartOpen: false,
      paymentMethod: "card",
      bookingRef: null,

      setStep: (s) => set({ step: s }),
      setSearch: (origin, destination, date) => set({ origin, destination, date }),
      setFlights: (flights) => set({ flights }),
      selectFlight: (id) => set({ selectedFlightId: id }),
      setPassengerCount: (n) => set({ passengerCount: Math.max(1, Math.min(9, n)) }),
      addPassenger: (p) =>
        set((st) => ({ passengers: [...st.passengers, { ...p, id: crypto.randomUUID() }] })),
      updatePassenger: (id, patch) =>
        set((st) => ({
          passengers: st.passengers.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),
      removePassenger: (id) =>
        set((st) => ({ passengers: st.passengers.filter((x) => x.id !== id) })),
      clearPassengers: () => set({ passengers: [] }),
      setCartOpen: (b) => set({ cartOpen: b }),
      setPayment: (p) => set({ paymentMethod: p }),
      finalize: (ref) =>
        set({
          bookingRef:
            ref ??
            ("AUR-" +
              Math.random().toString(36).slice(2, 8).toUpperCase() +
              "-" +
              Math.random().toString(36).slice(2, 5).toUpperCase()),
          step: "itinerary",
        }),
      resetAll: () =>
        set({
          step: "search",
          origin: "",
          destination: "",
          date: "",
          flights: [],
          selectedFlightId: null,
          passengerCount: 1,
          passengers: [],
          bookingRef: null,
          cartOpen: false,
        }),

      grandTotal: () =>
        get().passengers.reduce((sum, p) => sum + peekPrice(p.basePrice, p.cabin), 0),
      selectedFlight: () => get().flights.find((f) => f.id === get().selectedFlightId),
    }),
    {
      name: "aurum-cart",
      partialize: (s) => ({
        passengers: s.passengers,
        flights: s.flights,
        selectedFlightId: s.selectedFlightId,
        origin: s.origin,
        destination: s.destination,
        date: s.date,
      }),
    }
  )
);

export const cabinLabel = (c: CabinClass) => (c === "economy" ? "Economy" : "Business");
