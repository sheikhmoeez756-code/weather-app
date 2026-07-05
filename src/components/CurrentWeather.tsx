import type { Forecast, Place, Unit } from "../types/weather";
import { describeWeather } from "../lib/weatherCodes";
import {
  formatTime,
  formatWind,
  toTemp,
  unitSymbol,
  windDirection,
} from "../lib/format";
import WeatherIcon from "./WeatherIcon";
import StatCard from "./StatCard";

interface Props {
  place: Place;
  forecast: Forecast;
  unit: Unit;
}

export default function CurrentWeather({ place, forecast, unit }: Props) {
  const { current, daily } = forecast;
  const { label, group } = describeWeather(current.weather_code);
  const isDay = current.is_day === 1;

  return (
    <div className="animate-fade-up">
      {/* Hero */}
      <div className="flex flex-wrap items-center gap-x-10 gap-y-4 px-2 py-8 text-white">
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold tracking-tight">{place.name}</h1>
          <div className="mt-0.5 text-[15px] text-white/75">
            {[place.admin1, place.country].filter(Boolean).join(", ")}
          </div>
          <div className="my-2 flex items-start text-[110px] font-extralight leading-none tracking-tighter">
            {toTemp(current.temperature_2m, unit)}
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
        <div className="ml-auto drop-shadow-xl">
          <WeatherIcon group={group} isDay={isDay} size={150} />
        </div>
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard
          label="Feels like"
          value={`${toTemp(current.apparent_temperature, unit)}${unitSymbol(unit)}`}
        />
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
        />
        <StatCard
          label="Wind"
          value={formatWind(current.wind_speed_10m, unit)}
          sub={`From ${windDirection(current.wind_direction_10m)}`}
        />
        <StatCard
          label="Pressure"
          value={
            unit === "fahrenheit"
              ? `${(current.pressure_msl * 0.02953).toFixed(2)} inHg`
              : `${Math.round(current.pressure_msl)} hPa`
          }
          sub="Sea level"
        />
        <StatCard label="Sunrise" value={formatTime(daily.sunrise[0])} />
        <StatCard label="Sunset" value={formatTime(daily.sunset[0])} />
        <StatCard
          label="Precipitation"
          value={`${current.precipitation} mm`}
          sub="Last hour"
        />
        <StatCard
          label="Rain chance"
          value={`${daily.precipitation_probability_max[0] ?? 0}%`}
          sub="Today"
        />
      </div>
    </div>
  );
}
