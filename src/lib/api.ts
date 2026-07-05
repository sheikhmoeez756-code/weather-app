import type { Forecast, Place } from "../types/weather";

// Open-Meteo is free and needs no API key.
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

/** Look up cities matching a search query. */
export async function searchCities(query: string): Promise<Place[]> {
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const data = await res.json();
  return (data.results ?? []).map(
    (r: {
      id: number;
      name: string;
      country?: string;
      admin1?: string;
      latitude: number;
      longitude: number;
    }): Place => ({
      id: r.id,
      name: r.name,
      country: r.country ?? "",
      admin1: r.admin1 ?? "",
      latitude: r.latitude,
      longitude: r.longitude,
    }),
  );
}

/** Fetch the full forecast for a place. */
export async function fetchForecast(place: Place): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m",
    hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "7",
  });
  const res = await fetch(`${FORECAST_URL}?${params}`);
  if (!res.ok) throw new Error(`Forecast failed (${res.status})`);
  const data = await res.json();
  if (!data.current || !data.hourly || !data.daily) {
    throw new Error("Incomplete forecast data");
  }
  return data as Forecast;
}
