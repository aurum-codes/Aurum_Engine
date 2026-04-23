// Aurum flight engine — direct port of the C++ FlightGenerator + Ticket logic.
// Logic: Economy = base + 50 | Business = (base * 1.15) + 150
// Prefixes: SKYLINK, AERO, GLOBE

import { type Airport, getAirport, distanceKm } from "./airports";

export type CabinClass = "economy" | "business";

export interface FlightRoute {
  id: string;
  // IATA codes
  origin: string;
  destination: string;
  originAirport?: Airport;
  destinationAirport?: Airport;
  flightNumber: string;
  airlineName: string;
  basePrice: number;
  durationMinutes: number;
  // ISO datetimes (UTC)
  departureUtc: string;
  arrivalUtc: string;
  // HH:MM in each airport's local time
  departureLocal: string;
  arrivalLocal: string;
  // Date string YYYY-MM-DD requested
  date: string;
  aircraft: string;
  stops: number;
}

export interface Passenger {
  id: string;
  name: string;
  cabin: CabinClass;
  flightId: string;
  basePrice: number;
  flightInfo: string;
}

const AIRLINES: { name: string; prefix: string; aircraft: string[] }[] = [
  { name: "SkyLink Airways", prefix: "SKYLINK", aircraft: ["Boeing 787-9", "Airbus A350-900", "Boeing 777-300ER"] },
  { name: "AeroJet Express", prefix: "AERO", aircraft: ["Airbus A321neo", "Boeing 737 MAX 8", "Embraer E190"] },
  { name: "Global Connect", prefix: "GLOBE", aircraft: ["Airbus A380-800", "Boeing 747-8", "Airbus A330-300"] },
];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateFlightNumber(prefix: string) {
  return `${prefix}-${rand(100, 999)}`;
}

function pad(n: number) { return n.toString().padStart(2, "0"); }

// Average cruise: ~850 km/h. Add taxi + climb/descent overhead.
function durationFromDistance(km: number) {
  const cruiseMin = (km / 850) * 60;
  return Math.max(45, Math.round(cruiseMin + 35 + rand(-10, 15)));
}

// Price scales with distance + airline jitter (Indian Rupees, realistic ranges)
// Domestic short hop (~500km) ≈ ₹3,500-5,500
// Mid-haul (~2000km)         ≈ ₹7,000-12,000
// Long-haul (~8000km)        ≈ ₹35,000-55,000
// Ultra long (~14000km)      ≈ ₹65,000-95,000
function priceFromDistance(km: number) {
  const fixed = 2200;          // base airport/fuel surcharge
  const perKm = 4.8;           // per-km fare component
  const base = fixed + km * perKm;
  const jitter = rand(-800, 2500);
  return Math.max(2499, Math.round(base + jitter));
}

// Format an ISO UTC instant in a given IANA timezone as HH:MM
function formatLocalHHMM(iso: string, tz: string): string {
  try {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    return fmt.format(new Date(iso));
  } catch {
    const d = new Date(iso);
    return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  }
}

export function formatLocalDate(iso: string, tz: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toDateString();
  }
}

export function findFlights(originIata: string, destIata: string, dateISO: string): FlightRoute[] {
  if (!originIata || !destIata) return [];
  const o = getAirport(originIata);
  const d = getAirport(destIata);
  if (!o || !d) return [];
  if (o.iata === d.iata) return [];

  const km = distanceKm(o, d);

  // Each airline runs 1-2 daily departures spaced through the day
  const flights: FlightRoute[] = [];
  AIRLINES.forEach((a, idx) => {
    const departuresCount = km > 6000 ? 1 : 2;
    for (let i = 0; i < departuresCount; i++) {
      // Departure at o-local time slot
      const slotHour = [6, 9, 13, 17, 21][((idx * 2) + i) % 5];
      const slotMin = [0, 15, 30, 45][rand(0, 3)];

      // Build a UTC instant for that local time on the given date
      const depUtc = localTimeToUtc(dateISO, slotHour, slotMin, o.tz);
      const dur = durationFromDistance(km);
      const arrUtc = new Date(depUtc.getTime() + dur * 60 * 1000);

      flights.push({
        id: crypto.randomUUID(),
        origin: o.iata,
        destination: d.iata,
        originAirport: o,
        destinationAirport: d,
        flightNumber: generateFlightNumber(a.prefix),
        airlineName: a.name,
        basePrice: priceFromDistance(km),
        durationMinutes: dur,
        departureUtc: depUtc.toISOString(),
        arrivalUtc: arrUtc.toISOString(),
        departureLocal: formatLocalHHMM(depUtc.toISOString(), o.tz),
        arrivalLocal: formatLocalHHMM(arrUtc.toISOString(), d.tz),
        date: dateISO,
        aircraft: a.aircraft[rand(0, a.aircraft.length - 1)],
        stops: km > 11000 ? 1 : 0,
      });
    }
  });

  // Sort by departure
  flights.sort((x, y) => x.departureUtc.localeCompare(y.departureUtc));
  return flights;
}

// Convert a wall-clock local time in IANA tz to a UTC Date.
function localTimeToUtc(dateISO: string, hour: number, minute: number, tz: string): Date {
  // Build a guess UTC datetime, then adjust by tz offset diff.
  const [y, m, d] = dateISO.split("-").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, hour, minute, 0));
  // Determine what that UTC instant looks like in the target tz.
  const localStr = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(guess);
  const get = (t: string) => Number(localStr.find((p) => p.type === t)?.value);
  const localAsUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"));
  const offset = guess.getTime() - localAsUtc;
  return new Date(guess.getTime() + offset);
}

// --- Ticket math (mirrors C++ peekPrice, scaled to INR) ---
export function peekEconomy(base: number) {
  const baggageFee = 750; // ₹750 baggage handling
  return base + baggageFee;
}

export function peekBusiness(base: number) {
  const luxuryTaxRate = 0.15;
  const loungeAccessFee = 4500; // ₹4,500 lounge + lie-flat upgrade
  return base + base * luxuryTaxRate + loungeAccessFee;
}

export function peekPrice(base: number, cabin: CabinClass) {
  return cabin === "economy" ? peekEconomy(base) : peekBusiness(base);
}

export function formatDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${pad(m)}m`;
}

export function formatMoney(n: number) {
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Detect overnight: arrival local date differs from departure local date
export function dayOffset(flight: FlightRoute): number {
  if (!flight.originAirport || !flight.destinationAirport) return 0;
  const depDate = new Intl.DateTimeFormat("en-CA", { timeZone: flight.originAirport.tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(flight.departureUtc));
  const arrDate = new Intl.DateTimeFormat("en-CA", { timeZone: flight.destinationAirport.tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(flight.arrivalUtc));
  if (depDate === arrDate) return 0;
  const a = new Date(depDate + "T00:00:00Z").getTime();
  const b = new Date(arrDate + "T00:00:00Z").getTime();
  return Math.round((b - a) / (24 * 3600 * 1000));
}
