// Maps WMO weather codes (what Open-Meteo returns) to a human label and an
// icon "group" that our <WeatherIcon> component knows how to draw.
export type WeatherGroup =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "rain"
  | "snow"
  | "storm";

interface WeatherInfo {
  label: string;
  group: WeatherGroup;
}

const CODES: Record<number, WeatherInfo> = {
  0: { label: "Clear sky", group: "clear" },
  1: { label: "Mostly clear", group: "clear" },
  2: { label: "Partly cloudy", group: "partly" },
  3: { label: "Overcast", group: "cloudy" },
  45: { label: "Fog", group: "fog" },
  48: { label: "Rime fog", group: "fog" },
  51: { label: "Light drizzle", group: "rain" },
  53: { label: "Drizzle", group: "rain" },
  55: { label: "Heavy drizzle", group: "rain" },
  56: { label: "Freezing drizzle", group: "rain" },
  57: { label: "Freezing drizzle", group: "rain" },
  61: { label: "Light rain", group: "rain" },
  63: { label: "Rain", group: "rain" },
  65: { label: "Heavy rain", group: "rain" },
  66: { label: "Freezing rain", group: "rain" },
  67: { label: "Freezing rain", group: "rain" },
  71: { label: "Light snow", group: "snow" },
  73: { label: "Snow", group: "snow" },
  75: { label: "Heavy snow", group: "snow" },
  77: { label: "Snow grains", group: "snow" },
  80: { label: "Light showers", group: "rain" },
  81: { label: "Showers", group: "rain" },
  82: { label: "Heavy showers", group: "rain" },
  85: { label: "Snow showers", group: "snow" },
  86: { label: "Snow showers", group: "snow" },
  95: { label: "Thunderstorm", group: "storm" },
  96: { label: "Thunderstorm", group: "storm" },
  99: { label: "Thunderstorm with hail", group: "storm" },
};

export function describeWeather(code: number): WeatherInfo {
  return CODES[code] ?? { label: "Unknown", group: "cloudy" };
}

// Background gradient chosen from the current conditions + whether it's day.
export function backgroundFor(group: WeatherGroup, isDay: boolean): string {
  if (!isDay) {
    return "linear-gradient(160deg,#0b1120 0%,#131d38 55%,#25324f 100%)";
  }
  const map: Record<WeatherGroup, string> = {
    clear: "linear-gradient(160deg,#2274c4 0%,#4f9ee0 50%,#9fd0f0 100%)",
    partly: "linear-gradient(160deg,#3a7ab5 0%,#6fa6d4 55%,#b6d6ea 100%)",
    cloudy: "linear-gradient(160deg,#54687d 0%,#7c93a6 55%,#aebfcb 100%)",
    fog: "linear-gradient(160deg,#6e7c88 0%,#93a0a9 55%,#bcc6cc 100%)",
    rain: "linear-gradient(160deg,#38495e 0%,#516579 55%,#75879a 100%)",
    snow: "linear-gradient(160deg,#728ba0 0%,#9fb4c4 55%,#d3dfe8 100%)",
    storm: "linear-gradient(160deg,#1e2634 0%,#333e50 55%,#515d70 100%)",
  };
  return map[group];
}
