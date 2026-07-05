import type { Forecast, Unit } from "../types/weather";
import { describeWeather } from "../lib/weatherCodes";
import { formatHour, toTemp } from "../lib/format";
import WeatherIcon from "./WeatherIcon";

interface Props {
  forecast: Forecast;
  unit: Unit;
}

export default function HourlyForecast({ forecast, unit }: Props) {
  const { current, hourly } = forecast;

  // Start the strip at the hour that contains "now", show the next 24 hours.
  let start = hourly.time.findIndex((t) => t > current.time);
  start = Math.max(0, start - 1);
  const end = Math.min(start + 24, hourly.time.length);

  const items = [];
  for (let i = start; i < end; i++) {
    const { group } = describeWeather(hourly.weather_code[i]);
    const probability = hourly.precipitation_probability?.[i] ?? 0;
    items.push(
      <div
        key={hourly.time[i]}
        className="flex flex-none basis-[74px] cursor-default flex-col items-center gap-2 rounded-2xl px-1 py-3 transition hover:bg-white/10"
      >
        <div className="whitespace-nowrap text-[13px] font-medium text-white/70">
          {i === start ? "Now" : formatHour(hourly.time[i])}
        </div>
        <WeatherIcon group={group} isDay={hourly.is_day[i] === 1} size={32} />
        <div className="text-[17px] font-semibold text-white">
          {toTemp(hourly.temperature_2m[i], unit)}°
        </div>
        <div className="h-[13px] text-[11px] text-sky-200">
          {probability >= 5 ? `${probability}%` : ""}
        </div>
      </div>,
    );
  }

  return (
    <div className="animate-fade-up rounded-3xl border border-white/15 bg-white/10 py-4 shadow-xl backdrop-blur-md">
      <div className="px-6 pb-2 text-xs font-semibold uppercase tracking-widest text-white/60">
        Next 24 hours
      </div>
      <div className="scrollbar-thin flex gap-0.5 overflow-x-auto px-3 pb-2">
        {items}
      </div>
    </div>
  );
}
