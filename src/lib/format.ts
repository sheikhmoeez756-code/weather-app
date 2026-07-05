import type { Unit } from "../types/weather";

/** Convert a Celsius value to the chosen unit and round to a whole number. */
export function toTemp(celsius: number, unit: Unit): number {
  const value = unit === "fahrenheit" ? (celsius * 9) / 5 + 32 : celsius;
  return Math.round(value);
}

export function unitSymbol(unit: Unit): string {
  return unit === "fahrenheit" ? "°F" : "°C";
}

/** Convert km/h wind speed to the unit-appropriate display string. */
export function formatWind(kmh: number, unit: Unit): string {
  if (unit === "fahrenheit") return `${Math.round(kmh * 0.621371)} mph`;
  return `${Math.round(kmh)} km/h`;
}

const COMPASS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];

export function windDirection(degrees: number): string {
  return COMPASS[Math.round(degrees / 22.5) % 16];
}

/** "2026-07-06T14:30" → "2:30 PM" (local to the forecast location). */
export function formatTime(iso: string): string {
  const hour = Number(iso.slice(11, 13));
  const minute = iso.slice(14, 16);
  const suffix = hour < 12 ? "AM" : "PM";
  const h12 = ((hour + 11) % 12) + 1;
  return `${h12}:${minute} ${suffix}`;
}

/** "2026-07-06T14:00" → "2 PM". */
export function formatHour(iso: string): string {
  const hour = Number(iso.slice(11, 13));
  const suffix = hour < 12 ? "AM" : "PM";
  const h12 = ((hour + 11) % 12) + 1;
  return `${h12} ${suffix}`;
}

/** "2026-07-06" → "Mon". */
export function weekday(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`);
  return date.toLocaleDateString("en-US", { weekday: "short" });
}
