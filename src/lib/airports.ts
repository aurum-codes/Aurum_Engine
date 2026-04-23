import raw from "@/data/airports.json";

export interface Airport {
  iata: string;
  name: string;
  city: string;
  country: string;
  tz: string;
  lat: number;
  lon: number;
}

export const AIRPORTS: Airport[] = raw as Airport[];

const BY_IATA = new Map(AIRPORTS.map((a) => [a.iata, a]));

export const getAirport = (iata: string) => BY_IATA.get(iata.toUpperCase());

export function searchAirports(query: string, limit = 8): Airport[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: { a: Airport; score: number }[] = [];
  for (const a of AIRPORTS) {
    let score = 0;
    const iata = a.iata.toLowerCase();
    const city = a.city.toLowerCase();
    const name = a.name.toLowerCase();
    const country = a.country.toLowerCase();
    if (iata === q) score = 1000;
    else if (iata.startsWith(q)) score = 800;
    else if (city === q) score = 700;
    else if (city.startsWith(q)) score = 600;
    else if (name.startsWith(q)) score = 500;
    else if (city.includes(q)) score = 400;
    else if (name.includes(q)) score = 300;
    else if (country.includes(q)) score = 100;
    if (score > 0) results.push({ a, score });
    if (results.length > 400) break;
  }
  results.sort((x, y) => y.score - x.score);
  return results.slice(0, limit).map((r) => r.a);
}

// Great-circle distance in km
export function distanceKm(a: Airport, b: Airport): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
