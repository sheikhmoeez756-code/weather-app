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
  load: (place: Place) => void;
  retry: () => void;
}

const FALLBACK_ERROR =
  "We couldn't reach the weather service. Check your connection and try again.";

/**
 * Owns the "which place + its forecast" state and the async fetch lifecycle.
 * A stale-response guard prevents an older request from overwriting a newer one.
 */
export function useWeather(initialPlace: Place | null): WeatherState {
  const [status, setStatus] = useState<Status>(initialPlace ? "loading" : "idle");
  const [place, setPlace] = useState<Place | null>(initialPlace);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [aqi, setAqi] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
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
    setAqi(null);

    fetchForecast(place)
      .then((data) => {
        if (!active) return;
        setForecast(data);
        setStatus("success");
      })
      .catch(() => {
        if (!active) return;
        setError(FALLBACK_ERROR);
        setStatus("error");
      });

    // Air quality is a separate, optional feed — it never blocks the forecast.
    fetchAirQuality(place).then((value) => {
      if (active) setAqi(value);
    });

    return () => {
      active = false;
    };
    // requestId lets retry()/load() re-trigger even for the same place object.
  }, [place, requestId]);

  return { status, place, forecast, aqi, error, load, retry };
}
