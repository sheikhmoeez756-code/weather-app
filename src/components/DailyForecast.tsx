import type { Forecast, Unit } from "../types/weather";
import { describeWeather } from "../lib/weatherCodes";
import { toTemp, weekday } from "../lib/format";
import { temperatureColor } from "../lib/temperatureColor";
import WeatherIcon from "./WeatherIcon";

interface Props {
  forecast: Forecast;
  unit: Unit;
  selectedDay: number;
  onSelectDay: (index: number) => void;
}

export default function DailyForecast({ forecast, unit, selectedDay, onSelectDay }: Props) {
  const { daily, current } = forecast;

  const lows = daily.temperature_2m_min;
  const highs = daily.temperature_2m_max;
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const span = Math.max(1, max - min);

  return (
    <div className="glass animate-fade-up rounded-3xl p-4">
      <div className="flex items-baseline justify-between px-2 pb-2">
        <span className="text-xs font-semibold uppercase tracking-widest text-white/60">
          7-day forecast
        </span>
        <span className="text-[11px] text-white/45">tap a day for its hours</span>
      </div>
      {daily.time.map((date, i) => {
        const { group } = describeWeather(daily.weather_code[i]);
        const probability = daily.precipitation_probability_max?.[i] ?? 0;
        const lo = lows[i];
        const hi = highs[i];

        const left = ((lo - min) / span) * 100;
        const width = Math.max(6, ((hi - lo) / span) * 100);
        const stops = Array.from({ length: 5 }, (_, k) => {
          const f = k / 4;
          return `${temperatureColor(lo + (hi - lo) * f)} ${f * 100}%`;
        }).join(", ");
        const gradient = `linear-gradient(90deg, ${stops})`;

        const nowPos =
          i === 0
            ? Math.max(0, Math.min(100, ((current.temperature_2m - min) / span) * 100))
            : null;
        const active = i === selectedDay;

        return (
          <button
            key={date}
            onClick={() => onSelectDay(i)}
            className={`flex w-full items-center gap-2 rounded-xl px-1.5 text-left transition sm:gap-3 sm:px-2 ${
              i === 0 ? "pb-2.5 pt-6" : "py-2.5"
            } ${active ? "bg-white/15" : "hover:bg-white/10"}`}
          >
            <div className="w-11 flex-none text-[14px] font-semibold text-white sm:w-14 sm:text-[15px]">
              {i === 0 ? "Today" : weekday(date)}
            </div>
            <div className="flex-none">
              <WeatherIcon group={group} size={30} />
            </div>
            <div className="w-8 flex-none text-center text-[11px] text-sky-200/85 sm:w-9 sm:text-xs">
              {probability >= 5 ? `${probability}%` : ""}
            </div>
            <div className="w-7 flex-none text-right text-[14px] font-medium text-white/70 sm:w-9 sm:text-[15px]">
              {toTemp(lo, unit)}°
            </div>
            <div className="relative h-2 min-w-[36px] flex-1 rounded-full bg-white/15 sm:min-w-[60px]">
              <div
                className="absolute inset-y-0 rounded-full"
                style={{ left: `${left}%`, width: `${width}%`, background: gradient }}
              />
              {nowPos !== null && (
                <>
                  <div
                    className="absolute -top-[18px] -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-slate-800 shadow"
                    style={{ left: `${nowPos}%` }}
                  >
                    {toTemp(current.temperature_2m, unit)}°
                  </div>
                  <div
                    className="absolute top-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow-[0_0_8px_rgba(255,255,255,0.7)]"
                    style={{ left: `${nowPos}%` }}
                  />
                </>
              )}
            </div>
            <div className="w-7 flex-none text-right text-[14px] font-semibold text-white sm:w-9 sm:text-[15px]">
              {toTemp(hi, unit)}°
            </div>
          </button>
        );
      })}
    </div>
  );
}
