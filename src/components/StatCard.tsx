import type { ReactNode } from "react";

interface Props {
  label: string;
  value: string;
  sub?: string;
  icon?: ReactNode;
  accent?: string; // tailwind text color for the icon, e.g. "text-sky-300"
}

export default function StatCard({ label, value, sub, icon, accent }: Props) {
  return (
    <div className="glass group rounded-2xl p-4 transition duration-200 hover:-translate-y-1 hover:bg-white/20">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/60">
        {icon && (
          <span className={`${accent ?? "text-white/70"} transition group-hover:scale-110`}>
            {icon}
          </span>
        )}
        {label}
      </div>
      <div className="mt-1.5 whitespace-nowrap text-[22px] font-semibold text-white">
        {value}
      </div>
      {sub && <div className="mt-0.5 h-4 text-xs text-white/60">{sub}</div>}
    </div>
  );
}

// ── Small inline icons used by the stat cards ───────────────────────────
const s = { width: 15, height: 15, viewBox: "0 0 24 24", fill: "none" } as const;
const stroke = {
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const icons = {
  feels: (
    <svg {...s}>
      <path d="M12 3v11" {...stroke} />
      <circle cx="12" cy="17" r="3.5" {...stroke} />
    </svg>
  ),
  humidity: (
    <svg {...s}>
      <path d="M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11z" {...stroke} />
    </svg>
  ),
  wind: (
    <svg {...s}>
      <path d="M3 8h12a2.5 2.5 0 1 0-2.5-2.5M3 16h9a2.5 2.5 0 1 1-2.5 2.5" {...stroke} />
    </svg>
  ),
  pressure: (
    <svg {...s}>
      <circle cx="12" cy="12" r="8.5" {...stroke} />
      <path d="M12 12l4-3" {...stroke} />
    </svg>
  ),
  sunrise: (
    <svg {...s}>
      <path d="M4 18h16M12 4v6m-4 0a4 4 0 0 1 8 0M8 7l-1-1M17 7l1-1" {...stroke} />
    </svg>
  ),
  sunset: (
    <svg {...s}>
      <path d="M4 18h16M12 10V4m-4 6a4 4 0 0 1 8 0M8 7l-1-1M17 7l1-1" {...stroke} />
    </svg>
  ),
  drop: (
    <svg {...s}>
      <path d="M12 3s6 6.5 6 11a6 6 0 1 1-12 0c0-4.5 6-11 6-11z" {...stroke} />
    </svg>
  ),
  umbrella: (
    <svg {...s}>
      <path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 12v7a2.5 2.5 0 0 0 5 0" {...stroke} />
    </svg>
  ),
  uv: (
    <svg {...s}>
      <circle cx="12" cy="12" r="4" {...stroke} />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" {...stroke} />
    </svg>
  ),
  eye: (
    <svg {...s}>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" {...stroke} />
      <circle cx="12" cy="12" r="2.5" {...stroke} />
    </svg>
  ),
  air: (
    <svg {...s}>
      <path d="M3 8h11a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h9a2 2 0 1 1-2 2" {...stroke} />
    </svg>
  ),
};
