import { useEffect, useRef, useState } from "react";
import type { Place, Unit } from "./types/weather";
import { reverseGeocode, searchCities } from "./lib/api";
import { backgroundFor, describeWeather, glowFor } from "./lib/weatherCodes";
import { useWeather } from "./hooks/useWeather";
import SearchBar from "./components/SearchBar";
import CurrentWeather from "./components/CurrentWeather";
import HourlyForecast from "./components/HourlyForecast";
import DailyForecast from "./components/DailyForecast";
import SunArc from "./components/SunArc";
import LoadingSkeleton from "./components/LoadingSkeleton";
import ErrorState from "./components/ErrorState";
import AmbientEffects from "./components/AmbientEffects";

const DEFAULT_CITY = "San Francisco";

// ── localStorage helpers (safe if storage is unavailable) ────────────────
function readPlace(): Place | null {
  try {
    const raw = localStorage.getItem("wx.place");
    return raw ? (JSON.parse(raw) as Place) : null;
  } catch {
    return null;
  }
}
function readUnit(): Unit {
  try {
    return localStorage.getItem("wx.unit") === "fahrenheit" ? "fahrenheit" : "celsius";
  } catch {
    return "celsius";
  }
}
function readSaved(): Place[] {
  try {
    const raw = JSON.parse(localStorage.getItem("wx.saved") || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

// Identity for a place, tolerant of tiny coordinate differences.
const keyOf = (p: Place) => `${Math.round(p.latitude * 100)},${Math.round(p.longitude * 100)}`;

export default function App() {
  const [unit, setUnit] = useState<Unit>(readUnit);
  const [saved, setSaved] = useState<Place[]>(readSaved);
  const [note, setNote] = useState<string | null>(null);
  const noteTimer = useRef<ReturnType<typeof setTimeout>>();
  const { status, place, forecast, aqi, error, stale, updatedAt, load, retry } =
    useWeather(readPlace());
  const [selectedDay, setSelectedDay] = useState(0);

  // On first load with no saved city, fall back to a sensible default.
  useEffect(() => {
    if (place) return;
    let active = true;
    searchCities(DEFAULT_CITY)
      .then((results) => {
        if (active && results[0]) load(results[0]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist unit, last-viewed city, and saved list.
  useEffect(() => {
    try {
      localStorage.setItem("wx.unit", unit);
    } catch {
      /* ignore */
    }
  }, [unit]);
  useEffect(() => {
    setSelectedDay(0); // reset to "today" whenever the city changes
    if (!place) return;
    try {
      localStorage.setItem("wx.place", JSON.stringify(place));
    } catch {
      /* ignore */
    }
  }, [place]);

  function persistSaved(list: Place[]) {
    setSaved(list);
    try {
      localStorage.setItem("wx.saved", JSON.stringify(list));
    } catch {
      /* ignore */
    }
  }

  function toast(message: string) {
    clearTimeout(noteTimer.current);
    setNote(message);
    noteTimer.current = setTimeout(() => setNote(null), 3500);
  }

  const isSaved = place ? saved.some((s) => keyOf(s) === keyOf(place)) : false;

  function toggleSave() {
    if (!place) return;
    if (isSaved) {
      persistSaved(saved.filter((s) => keyOf(s) !== keyOf(place)));
      toast(`Removed ${place.name}`);
    } else {
      persistSaved(saved.concat([place]));
      toast(`Saved ${place.name}`);
    }
  }

  function onGeolocate() {
    if (!navigator.geolocation) {
      toast("Location isn't available in this browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const p = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        load(p);
      },
      () => toast("Location access denied — search for a city instead"),
      { timeout: 8000, maximumAge: 600000 },
    );
  }

  // Background + ambient effects reflect the current conditions once we have data.
  const group = forecast ? describeWeather(forecast.current.weather_code).group : "clear";
  const isDay = forecast ? forecast.current.is_day === 1 : false;
  const background = forecast
    ? backgroundFor(group, isDay)
    : "linear-gradient(165deg,#060a1c 0%,#0f1a3c 45%,#22345f 100%)";

  const isLoading = status === "loading" || (status === "idle" && !forecast);

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden text-white transition-[background] duration-[1200ms]"
      style={{ background }}
    >
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-[background] duration-[1200ms]"
        style={{ background: glowFor(group, isDay) }}
      />
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(120vw 70vh at 50% 120%, rgba(0,0,0,0.28), rgba(0,0,0,0) 70%)",
        }}
      />
      {forecast && <AmbientEffects group={group} isDay={isDay} />}

      <div
        className="relative z-10 mx-auto max-w-5xl"
        style={{
          paddingTop: "max(1.5rem, env(safe-area-inset-top))",
          paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
          paddingLeft: "max(1rem, env(safe-area-inset-left))",
          paddingRight: "max(1rem, env(safe-area-inset-right))",
        }}
      >
        <SearchBar
          unit={unit}
          onUnitChange={setUnit}
          onSelect={load}
          onGeolocate={onGeolocate}
          canSave={!!place}
          isSaved={isSaved}
          onToggleSave={toggleSave}
        />

        {/* Saved-city chips */}
        {saved.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {saved.map((s) => {
              const active = place && keyOf(s) === keyOf(place);
              return (
                <div
                  key={keyOf(s)}
                  onClick={() => load(s)}
                  className={`flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pl-4 pr-2 text-sm font-medium backdrop-blur-md transition active:scale-95 ${
                    active
                      ? "border-white/50 bg-white/25"
                      : "border-white/20 bg-white/10 hover:bg-white/20"
                  }`}
                >
                  <span>{s.name}</span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      persistSaved(saved.filter((x) => keyOf(x) !== keyOf(s)));
                    }}
                    title="Remove"
                    className="flex h-5 w-5 items-center justify-center rounded-full opacity-60 transition hover:bg-white/20 hover:opacity-100"
                  >
                    <svg width="10" height="10" viewBox="0 0 12 12">
                      <line x1="2" y1="2" x2="10" y2="10" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
                      <line x1="10" y1="2" x2="2" y2="10" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
                    </svg>
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Offline notice: shown when displaying cached data */}
        {stale && (
          <div className="mt-3 flex items-center gap-2 rounded-2xl border border-amber-300/30 bg-amber-400/15 px-4 py-2.5 text-sm text-amber-50 backdrop-blur-md">
            <span aria-hidden="true">📴</span>
            <span>
              You're offline — showing the last saved weather
              {updatedAt
                ? ` (updated ${new Date(updatedAt).toLocaleString([], {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })})`
                : ""}
              .
            </span>
          </div>
        )}

        {isLoading && <LoadingSkeleton />}

        {status === "error" && error && <ErrorState message={error} onRetry={retry} />}

        {status === "success" && forecast && place && (
          <div className="mt-2 flex flex-col gap-4">
            <CurrentWeather place={place} forecast={forecast} aqi={aqi} unit={unit} stale={stale} />
            <HourlyForecast forecast={forecast} unit={unit} dayIndex={selectedDay} />
            <SunArc
              sunrise={forecast.daily.sunrise[0]}
              sunset={forecast.daily.sunset[0]}
              currentTime={forecast.current.time}
            />
            <DailyForecast
              forecast={forecast}
              unit={unit}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
            />
            <div className="py-4 text-center text-xs text-white/55">
              Live data from Open-Meteo · Times shown in {forecast.timezone}
            </div>
          </div>
        )}
      </div>

      {/* Transient toast */}
      {note && (
        <div
          className="fixed left-1/2 z-50 -translate-x-1/2 animate-fade-up whitespace-nowrap rounded-full border border-white/20 bg-slate-900/90 px-5 py-2.5 text-sm font-medium shadow-2xl backdrop-blur-xl"
          style={{ bottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
        >
          {note}
        </div>
      )}
    </div>
  );
}
