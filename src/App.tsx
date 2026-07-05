import { useEffect, useState } from "react";
import type { Place, Unit } from "./types/weather";
import { searchCities } from "./lib/api";
import { backgroundFor, describeWeather } from "./lib/weatherCodes";
import { useWeather } from "./hooks/useWeather";
import SearchBar from "./components/SearchBar";
import CurrentWeather from "./components/CurrentWeather";
import HourlyForecast from "./components/HourlyForecast";
import DailyForecast from "./components/DailyForecast";
import LoadingState from "./components/LoadingState";
import ErrorState from "./components/ErrorState";

const DEFAULT_CITY = "San Francisco";

// ── Small localStorage helpers (safe if storage is unavailable) ──────────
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
    return localStorage.getItem("wx.unit") === "fahrenheit"
      ? "fahrenheit"
      : "celsius";
  } catch {
    return "celsius";
  }
}

export default function App() {
  const [unit, setUnit] = useState<Unit>(readUnit);
  const { status, place, forecast, error, load, retry } = useWeather(readPlace());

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

  // Persist the chosen unit and the last-viewed city.
  useEffect(() => {
    try {
      localStorage.setItem("wx.unit", unit);
    } catch {
      /* ignore */
    }
  }, [unit]);
  useEffect(() => {
    if (!place) return;
    try {
      localStorage.setItem("wx.place", JSON.stringify(place));
    } catch {
      /* ignore */
    }
  }, [place]);

  // Background reflects the current conditions once we have data.
  let background = "linear-gradient(160deg,#0b1120 0%,#131d38 55%,#25324f 100%)";
  if (forecast) {
    const { group } = describeWeather(forecast.current.weather_code);
    background = backgroundFor(group, forecast.current.is_day === 1);
  }

  const isLoading = status === "loading" || (status === "idle" && !forecast);

  return (
    <div
      className="min-h-screen w-full text-white transition-[background] duration-1000"
      style={{ background }}
    >
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <SearchBar unit={unit} onUnitChange={setUnit} onSelect={load} />

        {isLoading && <LoadingState />}

        {status === "error" && error && (
          <ErrorState message={error} onRetry={retry} />
        )}

        {status === "success" && forecast && place && (
          <div className="mt-2 flex flex-col gap-4">
            <CurrentWeather place={place} forecast={forecast} unit={unit} />
            <HourlyForecast forecast={forecast} unit={unit} />
            <DailyForecast forecast={forecast} unit={unit} />
            <div className="py-4 text-center text-xs text-white/55">
              Live data from Open-Meteo · Times shown in {forecast.timezone}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
