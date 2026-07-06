// ── Shared domain types ────────────────────────────────────────────────
// A single place returned by the geocoding API.
export interface Place {
  id: number;
  name: string;
  country: string;
  admin1: string; // state / region
  latitude: number;
  longitude: number;
}

export type Unit = "celsius" | "fahrenheit";

// The subset of the Open-Meteo forecast response that we actually use.
export interface Forecast {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    is_day: number;
    pressure_msl: number;
    precipitation: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    is_day: number[];
    uv_index: number[];
    visibility: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    precipitation_probability_max: number[];
  };
}
