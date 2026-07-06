import { useCallback, useEffect, useState } from "react";
import type { Forecast, Place } from "../types/weather";
import { fetchAirQuality, fetchForecast } from "../lib/api";

type Status = "idle" | "loading" | "success" | "error";

interface WeatherState {
  status: Status;
  place: Place | null;
  forecast: Forecast | null;
  aqi: number | null;
  error: string | null;
  stale: boolean; // true when showing cached data because the network failed
  updatedAt: number | null; // ms timestamp of the data currently shown
  load: (place: Place) => void;
  retry: () => void;
}

const FALLBACK_ERROR =
  "We couldn't reach the weather service. Check your connection and try again.";

// ── Offline cache: remember the last successful forecast per place ───────
const CACHE_KEY = "wx.cache";
const keyOf = (p: Place) =>
  `${Math.round(p.latitude * 100)},${Math.round(p.longitude * 100)}`;

interface CacheEntry {
  place: Place;
  forecast: Forecast;
  aqi: number | null;
  savedAt: number;
}

function readCache(): CacheEntry | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as CacheEntry) : null;
  } catch {
    return null;
  }
}
function writeCache(entry: CacheEntry) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    /* storage may be unavailable — ignore */
  }
}

/**
 * Owns the "which place + its forecast" state and the async fetch lifecycle.
 * A stale-response guard prevents an older request from overwriting a newer one.
 * On a failed fetch (e.g. offline) it falls back to the last cached forecast.
 */
export function useWeather(initialPlace: Place | null): WeatherState {
  const [status, setStatus] = useState<Status>(initialPlace ? "loading" : "idle");
  const [place, setPlace] = useState<Place | null>(initialPlace);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [aqi, setAqi] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [requestId, setRequestId] = useState(0);

  const load = useCallback((next: Place) => {
    setPlace(next);
    setRequestId((id) => id + 1);
  }, []);

  const retry = useCallback(() => {
    if (place) setRequestId((id) => id + 1);
  }, [place]);

  useEffect(() => {
    if (!place) return;
    let active = true;
    setStatus("loading");
    setError(null);
    setStale(false);
    setAqi(null);

    fetchForecast(place)
      .then((data) => {
        if (!active) return;
        const now = Date.now();
        setForecast(data);
        setStatus("success");
        setStale(false);
        setUpdatedAt(now);
        writeCache({ place, forecast: data, aqi: null, savedAt: now });
      })
      .catch(() => {
        if (!active) return;
        // Network failed (offline?) — show the last saved forecast if we have one.
        const cached = readCache();
        if (cached && keyOf(cached.place) === keyOf(place)) {
          setForecast(cached.forecast);
          setAqi(cached.aqi);
          setUpdatedAt(cached.savedAt);
          setStale(true);
          setStatus("success");
        } else {
          setError(FALLBACK_ERROR);
          setStatus("error");
        }
      });

    // Air quality is a separate, optional feed — it never blocks the forecast.
    fetchAirQuality(place).then((value) => {
      if (!active) return;
      setAqi(value);
      const cached = readCache();
      if (cached && keyOf(cached.place) === keyOf(place)) {
        writeCache({ ...cached, aqi: value });
      }
    });

    return () => {
      active = false;
    };
    // requestId lets retry()/load() re-trigger even for the same place object.
  }, [place, requestId]);

  return { status, place, forecast, aqi, error, stale, updatedAt, load, retry };
}
