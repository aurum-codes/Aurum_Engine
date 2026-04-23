import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Plane } from "lucide-react";
import { searchAirports, getAirport, type Airport } from "@/lib/airports";

interface Props {
  label: string;
  value: string; // IATA
  onChange: (iata: string) => void;
  placeholder?: string;
}

export const AirportPicker = ({ label, value, onChange, placeholder }: Props) => {
  const selected = value ? getAirport(value) : undefined;
  const [query, setQuery] = useState(selected ? formatAirport(selected) : "");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected) setQuery(formatAirport(selected));
  }, [value]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const results = useMemo(() => {
    if (!open) return [];
    // If user hasn't changed text since selection, show empty (avoid spam)
    if (selected && query === formatAirport(selected)) return [];
    return searchAirports(query, 8);
  }, [query, open, selected]);

  const pick = (a: Airport) => {
    onChange(a.iata);
    setQuery(formatAirport(a));
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <label className="group relative flex items-center gap-3 h-16 px-5 rounded-2xl bg-input/40 border border-transparent focus-within:border-gold-soft focus-within:bg-input/70 transition-all">
        <MapPin className="h-4 w-4 text-gold/80 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</div>
          <input
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); setHi(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
              else if (e.key === "Enter" && results[hi]) { e.preventDefault(); pick(results[hi]); }
              else if (e.key === "Escape") setOpen(false);
            }}
            placeholder={placeholder ?? "City or IATA code"}
            className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground/60 text-base truncate"
          />
        </div>
        {selected && (
          <span className="hidden sm:inline-block px-2 py-1 rounded-md bg-gold/10 text-gold text-xs font-mono tracking-widest">
            {selected.iata}
          </span>
        )}
      </label>

      {open && results.length > 0 && (
        <div className="absolute z-50 left-0 right-0 mt-2 glass-strong rounded-2xl border border-gold-soft/30 shadow-deep overflow-hidden max-h-80 overflow-y-auto">
          {results.map((a, i) => (
            <button
              type="button"
              key={a.iata + a.name}
              onMouseEnter={() => setHi(i)}
              onClick={() => pick(a)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                i === hi ? "bg-gold/10" : "hover:bg-gold/5"
              }`}
            >
              <Plane className="h-4 w-4 text-gold/70 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm truncate">
                  <span className="text-foreground">{a.city}</span>
                  <span className="text-muted-foreground"> · {a.name}</span>
                </div>
                <div className="text-[11px] text-muted-foreground truncate">{a.country}</div>
              </div>
              <span className="font-mono text-xs text-gold tracking-widest">{a.iata}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

function formatAirport(a: Airport) {
  return `${a.city} (${a.iata})`;
}
