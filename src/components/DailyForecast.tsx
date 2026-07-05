import type { Forecast, Unit } from "../types/weather";
import { describeWeather } from "../lib/weatherCodes";
import { toTemp, weekday } from "../lib/format";
import WeatherIcon from "./WeatherIcon";

interface Props {
  forecast: Forecast;
  unit: Unit;
}

export default function DailyForecast({ forecast, unit }: Props) {
  const { daily } = forecast;

  // Shared temperature scale so the range bars are comparable across days.
  const lows = daily.temperature_2m_min;
  const highs = daily.temperature_2m_max;
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const span = Math.max(1, max - min);

  return (
    <div className="animate-fade-up rounded-3xl border border-white/15 bg-white/10 p-4 shadow-xl backdrop-blur-md">
      <div className="px-2 pb-2 text-xs font-semibold uppercase tracking-widest text-white/60">
        7-day forecast
      </div>
      {daily.time.map((date, i) => {
        const { group } = describeWeather(daily.weather_code[i]);
        const probability = daily.precipitation_probability_max?.[i] ?? 0;
        const left = ((lows[i] - min) / span) * 100;
        const width = Math.max(4, ((highs[i] - lows[i]) / span) * 100);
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
            <div className="w-9 flex-none text-right text-[15px] font-medium text-white/65">
              {toTemp(lows[i], unit)}°
            </div>
            <div className="relative h-1.5 min-w-[50px] flex-1 overflow-hidden rounded-full bg-white/15">
              <div
                className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-300 to-amber-300"
                style={{ left: `${left}%`, width: `${width}%` }}
              />
            </div>
            <div className="w-9 flex-none text-right text-[15px] font-semibold text-white">
              {toTemp(highs[i], unit)}°
            </div>
          </div>
        );
      })}
    </div>
  );
}
