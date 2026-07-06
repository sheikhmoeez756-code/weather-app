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
// Multi-stop for depth; a radial "sky glow" is layered on top by the app.
export function backgroundFor(group: WeatherGroup, isDay: boolean): string {
  if (!isDay) {
    const night: Record<WeatherGroup, string> = {
      clear: "linear-gradient(165deg,#060a1c 0%,#0f1a3c 45%,#22345f 100%)",
      partly: "linear-gradient(165deg,#080c1e 0%,#131d40 48%,#293a63 100%)",
      cloudy: "linear-gradient(165deg,#0b1120 0%,#1b2740 50%,#33425a 100%)",
      fog: "linear-gradient(165deg,#0d121d 0%,#232c3b 52%,#414b59 100%)",
      rain: "linear-gradient(165deg,#080d18 0%,#161f30 50%,#2b3a4f 100%)",
      snow: "linear-gradient(165deg,#0e1626 0%,#25334c 50%,#48597a 100%)",
      storm: "linear-gradient(165deg,#04060d 0%,#10131f 50%,#252838 100%)",
    };
    return night[group];
  }
  const day: Record<WeatherGroup, string> = {
    clear: "linear-gradient(165deg,#1b6fd0 0%,#3f9ae6 42%,#7ec2ef 78%,#bfe3f7 100%)",
    partly: "linear-gradient(165deg,#2f74bd 0%,#5f9fd8 46%,#a2cbe8 100%)",
    cloudy: "linear-gradient(165deg,#4a5f76 0%,#748aa0 52%,#aebfce 100%)",
    fog: "linear-gradient(165deg,#63717f 0%,#8b99a4 52%,#c1cbd1 100%)",
    rain: "linear-gradient(165deg,#2d3d52 0%,#48607a 52%,#7f93a8 100%)",
    snow: "linear-gradient(165deg,#65809a 0%,#93aec4 52%,#d6e2ec 100%)",
    storm: "linear-gradient(165deg,#161d29 0%,#2c3749 52%,#4a5872 100%)",
  };
  return day[group];
}

/**
 * A soft radial "sun/moon glow" layered over the gradient for depth. Returns a
 * CSS background value positioned toward the top-right (where the icon sits).
 */
export function glowFor(group: WeatherGroup, isDay: boolean): string {
  if (!isDay) {
    return "radial-gradient(60vw 60vw at 82% -8%, rgba(150,180,235,0.22), rgba(150,180,235,0) 60%)";
  }
  const warm =
    "radial-gradient(58vw 58vw at 84% -6%, rgba(255,236,180,0.55), rgba(255,236,180,0.10) 42%, rgba(255,236,180,0) 68%)";
  const cool =
    "radial-gradient(58vw 58vw at 84% -6%, rgba(255,255,255,0.30), rgba(255,255,255,0) 62%)";
  return group === "clear" || group === "partly" ? warm : cool;
}
