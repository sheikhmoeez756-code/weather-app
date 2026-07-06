import { formatTime } from "../lib/format";

interface Props {
  sunrise: string; // location-local ISO
  sunset: string;
  currentTime: string;
}

function minutes(iso: string): number {
  return Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));
}

export default function SunArc({ sunrise, sunset, currentTime }: Props) {
  const sr = minutes(sunrise);
  const ss = minutes(sunset);
  const now = minutes(currentTime);
  const progress = Math.max(0, Math.min(1, (now - sr) / Math.max(1, ss - sr)));
  const isUp = now >= sr && now <= ss;

  const W = 260;
  const H = 96;
  const pad = 16;
  const top = 18;
  // A sine hump from sunrise (left) to sunset (right).
  const point = (f: number): [number, number] => {
    const x = pad + (W - 2 * pad) * f;
    const y = top + (H - top - 10) * (1 - Math.sin(Math.PI * f));
    return [x, y];
  };
  const line = (f: number) => point(f).join(" ");
  const track = `M ${line(0)} ${[0.25, 0.5, 0.75, 1].map((f) => `L ${line(f)}`).join(" ")}`;
  const traveled = `M ${line(0)} ${[progress * 0.25, progress * 0.5, progress * 0.75, progress]
    .map((f) => `L ${line(f)}`)
    .join(" ")}`;
  const [cx, cy] = point(progress);

  const dl = ss - sr;
  const daylight = `${Math.floor(dl / 60)}h ${dl % 60}m`;

  return (
    <div className="glass animate-fade-up rounded-3xl px-6 py-4">
      <div className="pb-1 text-xs font-semibold uppercase tracking-widest text-white/60">
        Sun
      </div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <svg
          width="100%"
          viewBox={`0 0 ${W} ${H}`}
          className="max-w-[280px] flex-1"
          style={{ overflow: "visible" }}
        >
          <line
            x1={pad}
            y1={H - 6}
            x2={W - pad}
            y2={H - 6}
            stroke="rgba(255,255,255,.22)"
            strokeWidth={1}
          />
          <path
            d={track}
            fill="none"
            stroke="rgba(255,255,255,.35)"
            strokeWidth={2}
            strokeDasharray="2 5"
            strokeLinecap="round"
          />
          {isUp && (
            <path
              d={traveled}
              fill="none"
              stroke="rgba(255,214,107,.9)"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          )}
          {isUp ? (
            <circle
              cx={cx}
              cy={cy}
              r={8}
              fill="#FFD66B"
              style={{ filter: "drop-shadow(0 0 8px rgba(255,214,107,.8))" }}
            />
          ) : (
            <circle
              cx={point(progress < 0.5 ? 0 : 1)[0]}
              cy={H - 6}
              r={6}
              fill="rgba(255,255,255,.45)"
            />
          )}
        </svg>

        <div className="flex flex-wrap gap-x-7 gap-y-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Sunrise
            </div>
            <div className="mt-0.5 text-xl font-semibold">{formatTime(sunrise)}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Sunset
            </div>
            <div className="mt-0.5 text-xl font-semibold">{formatTime(sunset)}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              Daylight
            </div>
            <div className="mt-0.5 text-xl font-semibold">{daylight}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
