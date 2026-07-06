import type { Forecast, Unit } from "../types/weather";
import { describeWeather } from "../lib/weatherCodes";
import { formatHour, toTemp } from "../lib/format";
import WeatherIcon from "./WeatherIcon";

interface Props {
  forecast: Forecast;
  unit: Unit;
  dayIndex: number; // 0 = today (from now), otherwise that day's full 24 hours
}

export default function HourlyForecast({ forecast, unit, dayIndex }: Props) {
  const { current, hourly, daily } = forecast;

  let start: number;
  let title: string;

  if (dayIndex === 0) {
    // From the hour containing "now".
    const found = hourly.time.findIndex((t) => t > current.time);
    start = Math.max(0, found - 1);
    title = "Next 24 hours";
  } else {
    // First hourly entry on the selected day's date.
    const date = daily.time[dayIndex];
    start = Math.max(0, hourly.time.findIndex((t) => t.startsWith(date)));
    const full = new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
      weekday: "long",
    });
    title = `${full} · hourly`;
  }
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
          {dayIndex === 0 && i === start ? "Now" : formatHour(hourly.time[i])}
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
    <div className="glass animate-fade-up rounded-3xl py-4">
      <div className="px-6 pb-2 text-xs font-semibold uppercase tracking-widest text-white/60">
        {title}
      </div>
      <div className="scrollbar-thin flex gap-0.5 overflow-x-auto px-3 pb-2">
        {items}
      </div>
    </div>
  );
}
