import type { Forecast, Unit } from "../types/weather";
import { describeWeather } from "../lib/weatherCodes";
import { toTemp, weekday } from "../lib/format";
import { temperatureColor } from "../lib/temperatureColor";
import WeatherIcon from "./WeatherIcon";

interface Props {
  forecast: Forecast;
  unit: Unit;
}

export default function DailyForecast({ forecast, unit }: Props) {
  const { daily, current } = forecast;

  return (
    <div className="glass animate-fade-up rounded-3xl p-4">
      <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-widest text-white/60">
        7-day forecast
      </div>
      {daily.time.map((date, i) => {
        const { group } = describeWeather(daily.weather_code[i]);
        const probability = daily.precipitation_probability_max?.[i] ?? 0;
        const lo = daily.temperature_2m_min[i];
        const hi = daily.temperature_2m_max[i];

        // Fully-filled bar: a gradient from the day's low-color to high-color.
        const gradient = `linear-gradient(90deg, ${temperatureColor(lo)}, ${temperatureColor(hi)})`;

        // "Now" marker: where the current temperature falls within today's range.
        const nowPos =
          i === 0
            ? Math.max(0, Math.min(1, (current.temperature_2m - lo) / Math.max(1, hi - lo)))
            : null;

        return (
          <div
            key={date}
            className="flex cursor-default items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/10"
          >
            <div className="w-16 flex-none text-[15px] font-semibold text-white">
              {i === 0 ? "Today" : weekday(date)}
            </div>
            <div className="flex-none">
              <WeatherIcon group={group} size={30} />
            </div>
            <div className="w-9 flex-none text-center text-xs text-sky-200/85">
              {probability >= 5 ? `${probability}%` : ""}
            </div>
            <div className="w-9 flex-none text-right text-[15px] font-medium text-white/70">
              {toTemp(lo, unit)}°
            </div>
            <div className="relative h-2 min-w-[50px] flex-1 overflow-hidden rounded-full">
              <div className="absolute inset-0 rounded-full" style={{ background: gradient }} />
              {nowPos !== null && (
                <div
                  className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white/90 shadow"
                  style={{ left: `${nowPos * 100}%` }}
                  title="Current temperature"
                />
              )}
            </div>
            <div className="w-9 flex-none text-right text-[15px] font-semibold text-white">
              {toTemp(hi, unit)}°
            </div>
          </div>
        );
      })}
    </div>
  );
}
