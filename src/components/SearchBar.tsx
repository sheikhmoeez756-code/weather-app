import { useEffect, useRef, useState } from "react";
import type { Place, Unit } from "../types/weather";
import { searchCities } from "../lib/api";

interface Props {
  unit: Unit;
  onUnitChange: (unit: Unit) => void;
  onSelect: (place: Place) => void;
  onGeolocate: () => void;
  canSave: boolean;
  isSaved: boolean;
  onToggleSave: () => void;
}

export default function SearchBar({
  unit,
  onUnitChange,
  onSelect,
  onGeolocate,
  canSave,
  isSaved,
  onToggleSave,
}: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout>>();

  // Debounced live search as the user types (min 2 characters).
  useEffect(() => {
    clearTimeout(debounce.current);
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    debounce.current = setTimeout(async () => {
      try {
        setResults(await searchCities(q));
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(debounce.current);
  }, [query]);

  function pick(place: Place) {
    onSelect(place);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  const showDropdown = open && query.trim().length >= 2;
  const noMatches = !searching && results.length === 0 && query.trim().length >= 2;

  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
      <div className="relative w-full min-w-0 sm:w-auto sm:flex-1">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 opacity-60"
          width="17"
          height="17"
          viewBox="0 0 20 20"
        >
          <circle cx="9" cy="9" r="6.2" stroke="#fff" strokeWidth="1.8" fill="none" />
          <line x1="13.6" y1="13.6" x2="18" y2="18" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) pick(results[0]);
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Search any city…"
          aria-label="Search for a city"
          className="w-full rounded-full border border-white/20 bg-white/10 py-3 pl-11 pr-5 text-[15px] font-medium text-white placeholder-white/55 outline-none backdrop-blur-md transition focus:border-white/50 focus:bg-white/20"
        />

        {showDropdown && (
          <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-2xl border border-white/15 bg-slate-900/90 shadow-2xl backdrop-blur-xl">
            {results.map((place) => (
              <button
                key={place.id}
                onMouseDown={() => pick(place)}
                className="flex w-full items-baseline justify-between gap-3 px-5 py-3 text-left transition hover:bg-white/10"
              >
                <span className="text-[15px] font-medium text-white">{place.name}</span>
                <span className="text-[13px] text-white/55">
                  {[place.admin1, place.country].filter(Boolean).join(", ")}
                </span>
              </button>
            ))}
            {searching && results.length === 0 && (
              <div className="px-5 py-3 text-sm text-white/60">Searching…</div>
            )}
            {noMatches && (
              <div className="px-5 py-3 text-sm text-white/60">
                No cities found — try another spelling
              </div>
            )}
          </div>
        )}
      </div>

      {/* Use my location */}
      <button
        onClick={onGeolocate}
        title="Use my location"
        aria-label="Use my location"
        className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md transition hover:bg-white/20 active:scale-95"
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="5.5" stroke="#fff" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="1.6" fill="#fff" />
          <path
            d="M12 1.5V5M12 19v3.5M1.5 12H5M19 12h3.5"
            stroke="#fff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Save current city */}
      <button
        onClick={onToggleSave}
        disabled={!canSave}
        title={isSaved ? "Remove from saved" : "Save this city"}
        aria-label={isSaved ? "Remove from saved" : "Save this city"}
        className="flex h-[46px] w-[46px] flex-none items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md transition hover:bg-white/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill={isSaved ? "#FFD66B" : "none"}
        >
          <path
            d="M12 3.2l2.6 5.27 5.82.85-4.21 4.1.99 5.79L12 16.98l-5.2 2.73.99-5.79-4.21-4.1 5.82-.85z"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Unit toggle */}
      <div className="flex flex-none gap-0.5 rounded-full border border-white/20 bg-white/10 p-0.5 backdrop-blur-md">
        {(["celsius", "fahrenheit"] as Unit[]).map((u) => (
          <button
            key={u}
            onClick={() => onUnitChange(u)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              unit === u ? "bg-white/90 text-slate-800" : "text-white"
            }`}
          >
            {u === "celsius" ? "°C" : "°F"}
          </button>
        ))}
      </div>
    </div>
  );
}
