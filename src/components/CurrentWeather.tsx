import type { Forecast, Place, Unit } from "../types/weather";
import { describeWeather } from "../lib/weatherCodes";
import { formatWind, toTemp, unitSymbol, windDirection } from "../lib/format";
import { useCountUp } from "../hooks/useCountUp";
import WeatherIcon from "./WeatherIcon";
import StatCard, { icons } from "./StatCard";
import LocalTime from "./LocalTime";

interface Props {
  place: Place;
  forecast: Forecast;
  aqi: number | null;
  unit: Unit;
  stale: boolean;
}

function uvLabel(uv: number): string {
  return uv < 3 ? "Low" : uv < 6 ? "Moderate" : uv < 8 ? "High" : uv < 11 ? "Very high" : "Extreme";
}

function aqiInfo(v: number | null): { label: string; accent: string } {
  if (v == null) return { label: "Loading…", accent: "text-white/70" };
  if (v <= 50) return { label: "Good", accent: "text-green-300" };
  if (v <= 100) return { label: "Moderate", accent: "text-yellow-300" };
  if (v <= 150) return { label: "Sensitive groups", accent: "text-orange-300" };
  if (v <= 200) return { label: "Unhealthy", accent: "text-red-300" };
  if (v <= 300) return { label: "Very unhealthy", accent: "text-purple-300" };
  return { label: "Hazardous", accent: "text-rose-400" };
}

export default function CurrentWeather({ place, forecast, aqi, unit, stale }: Props) {
  const { current, daily, hourly } = forecast;
  const { label, group } = describeWeather(current.weather_code);
  const isDay = current.is_day === 1;

  const heroTarget = toTemp(current.temperature_2m, unit);
  const animated = useCountUp(heroTarget);

  // Current-hour values for UV and visibility.
  const hourIndex = Math.max(0, hourly.time.findIndex((t) => t > current.time) - 1);
  const uv = hourly.uv_index?.[hourIndex];
  const visM = hourly.visibility?.[hourIndex];
  const ai = aqiInfo(aqi);

  return (
    <div className="animate-fade-up">
      {/* Hero */}
      <div className="flex flex-wrap items-center gap-x-10 gap-y-4 px-2 py-6 text-white sm:py-10">
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold tracking-tight drop-shadow-sm">
            {place.name}
          </h1>
          <div className="mt-0.5 text-[15px] text-white/75">
            {[place.admin1, place.country].filter(Boolean).join(", ")}
          </div>
          <div className="mt-1 text-[14px] font-medium text-white/70">
            <LocalTime timezone={forecast.timezone} />
          </div>
          <div className="my-2 flex items-start text-[clamp(88px,17vw,150px)] font-extralight leading-none tracking-tighter drop-shadow-[0_4px_24px_rgba(0,0,0,0.25)]">
            {Math.round(animated)}
            <span className="mt-3 text-[0.32em] font-light opacity-85">
              {unitSymbol(unit)}
            </span>
          </div>
          <div className="text-lg font-medium">{label}</div>
          <div className="mt-1 text-[15px] text-white/75">
            Feels like {toTemp(current.apparent_temperature, unit)}° &nbsp;·&nbsp; H{" "}
            {toTemp(daily.temperature_2m_max[0], unit)}° / L{" "}
            {toTemp(daily.temperature_2m_min[0], unit)}°
          </div>
        </div>

        {/* Icon with a soft glow halo behind it */}
        <div className="relative ml-auto grid place-items-center">
          <div
            className="absolute h-52 w-52 rounded-full"
            style={{
              background:
                "radial-gradient(circle,rgba(255,255,255,0.18),rgba(255,255,255,0) 65%)",
            }}
          />
          <div className="relative drop-shadow-[0_10px_30px_rgba(0,0,0,0.3)]">
            <WeatherIcon group={group} isDay={isDay} size={150} animate />
          </div>
        </div>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard
          label="Humidity"
          value={`${Math.round(current.relative_humidity_2m)}%`}
          sub={
            current.relative_humidity_2m >= 70
              ? "Humid"
              : current.relative_humidity_2m <= 30
                ? "Dry"
                : "Comfortable"
          }
          icon={icons.humidity}
          accent="text-sky-300"
        />
        <StatCard
          label="Wind"
          value={formatWind(current.wind_speed_10m, unit)}
          sub={`From ${windDirection(current.wind_direction_10m)}`}
          icon={icons.wind}
          accent="text-teal-200"
        />
        <StatCard
          label="Air quality"
          value={aqi != null ? String(Math.round(aqi)) : "—"}
          sub={aqi != null ? ai.label : stale ? "Unavailable offline" : "Loading…"}
          icon={icons.air}
          accent={ai.accent}
        />
        <StatCard
          label="UV index"
          value={uv != null ? String(Math.round(uv * 10) / 10) : "—"}
          sub={uv != null ? uvLabel(uv) : ""}
          icon={icons.uv}
          accent="text-amber-300"
        />
        <StatCard
          label="Visibility"
          value={
            visM != null
              ? unit === "fahrenheit"
                ? `${Math.round(visM / 1609.34)} mi`
                : `${Math.round(visM / 1000)} km`
              : "—"
          }
          sub={visM != null ? (visM >= 10000 ? "Perfectly clear" : visM >= 4000 ? "Moderate" : "Low") : ""}
          icon={icons.eye}
          accent="text-indigo-200"
        />
        <StatCard
          label="Pressure"
          value={
            unit === "fahrenheit"
              ? `${(current.pressure_msl * 0.02953).toFixed(2)} inHg`
              : `${Math.round(current.pressure_msl)} hPa`
          }
          sub="Sea level"
          icon={icons.pressure}
          accent="text-indigo-200"
        />
        <StatCard
          label="Rain chance"
          value={`${daily.precipitation_probability_max[0] ?? 0}%`}
          sub="Today"
          icon={icons.umbrella}
          accent="text-blue-300"
        />
        <StatCard
          label="Precipitation"
          value={`${current.precipitation} mm`}
          sub="Last hour"
          icon={icons.drop}
          accent="text-cyan-300"
        />
      </div>
    </div>
  );
}
