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

  // Shared weekly scale so bars are comparable across days.
  const lows = daily.temperature_2m_min;
  const highs = daily.temperature_2m_max;
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const span = Math.max(1, max - min);

  return (
    <div className="glass animate-fade-up rounded-3xl p-4">
      <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-widest text-white/60">
        7-day forecast
      </div>
      {daily.time.map((date, i) => {
        const { group } = describeWeather(daily.weather_code[i]);
        const probability = daily.precipitation_probability_max?.[i] ?? 0;
        const lo = lows[i];
        const hi = highs[i];

        // Segment position on the shared scale; colored by actual temperature.
        const left = ((lo - min) / span) * 100;
        const width = Math.max(6, ((hi - lo) / span) * 100);
        // Sample several points so the bar follows the true color scale.
        const stops = Array.from({ length: 5 }, (_, k) => {
          const f = k / 4;
          return `${temperatureColor(lo + (hi - lo) * f)} ${f * 100}%`;
        }).join(", ");
        const gradient = `linear-gradient(90deg, ${stops})`;

        // "Now" marker for today, positioned on the same shared scale.
        const nowPos =
          i === 0
            ? Math.max(0, Math.min(100, ((current.temperature_2m - min) / span) * 100))
            : null;

        return (
          <div
            key={date}
            className="flex cursor-default items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-white/10"
          >
            <div className="w-14 flex-none text-[15px] font-semibold text-white">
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
            {/* Full-width track with a floating temperature-colored range segment */}
            <div className="relative h-2 min-w-[60px] flex-1 rounded-full bg-white/15">
              <div
                className="absolute inset-y-0 rounded-full"
                style={{ left: `${left}%`, width: `${width}%`, background: gradient }}
              />
              {nowPos !== null && (
                <div
                  className="absolute top-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow-[0_0_8px_rgba(255,255,255,0.7)]"
                  style={{ left: `${nowPos}%` }}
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
