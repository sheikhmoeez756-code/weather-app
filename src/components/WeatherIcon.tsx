import type { CSSProperties } from "react";
import type { WeatherGroup } from "../lib/weatherCodes";

interface Props {
  group: WeatherGroup;
  isDay?: boolean;
  size?: number;
  /** Enable subtle motion. Off for the many small list icons (calm + cheap). */
  animate?: boolean;
}

/**
 * A compact set of hand-drawn SVG weather icons. Dependency-free so the bundle
 * stays small and they render crisply at any size. With `animate`, the sun's
 * rays rotate, clouds drift, and precipitation falls.
 */
export default function WeatherIcon({
  group,
  isDay = true,
  size = 64,
  animate = false,
}: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 64 64",
    fill: "none",
    style: { display: "block", overflow: "visible" as const, flex: "none" },
  };
  const anim = (a: string): CSSProperties => (animate ? { animation: a } : {});

  const cloud = (fill: string, drift = true) => (
    <g style={drift ? anim("wx-drift 5s ease-in-out infinite") : undefined}>
      <circle cx="22" cy="34" r="9.5" fill={fill} />
      <circle cx="34" cy="28" r="12.5" fill={fill} />
      <circle cx="45" cy="34" r="8.5" fill={fill} />
      <rect x="15" y="31" width="38" height="12" rx="6" fill={fill} />
    </g>
  );

  const sun = (cx: number, cy: number, r: number) => (
    <g>
      <g
        style={{
          transformOrigin: `${cx}px ${cy}px`,
          ...anim("wx-spin 26s linear infinite"),
        }}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line
            key={a}
            x1={cx}
            y1={cy - r - 4}
            x2={cx}
            y2={cy - r - 8.5}
            stroke="#FFD66B"
            strokeWidth={3}
            strokeLinecap="round"
            transform={`rotate(${a} ${cx} ${cy})`}
          />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={r} fill="#FFD66B" />
    </g>
  );

  const moon = (cx: number, cy: number, r: number) => {
    const maskId = `moon-${cx}-${cy}-${size}`;
    return (
      <g>
        <mask id={maskId}>
          <rect x="0" y="0" width="64" height="64" fill="#fff" />
          <circle cx={cx + r * 0.62} cy={cy - r * 0.45} r={r * 0.85} fill="#000" />
        </mask>
        <circle cx={cx} cy={cy} r={r} fill="#E9EEF8" mask={`url(#${maskId})`} />
      </g>
    );
  };

  const drops = (
    <g>
      {[22, 33, 44].map((x, i) => (
        <line
          key={x}
          x1={x}
          y1={48}
          x2={x - 2.5}
          y2={55}
          stroke="#9CD1FF"
          strokeWidth={3}
          strokeLinecap="round"
          style={anim(`wx-drop 1.3s ${i * 0.38}s linear infinite`)}
        />
      ))}
    </g>
  );

  const flakes = (
    <g>
      {[22, 33, 44].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={51}
          r={2.4}
          fill="#EAF3FC"
          style={anim(`wx-drop 1.9s ${i * 0.55}s linear infinite`)}
        />
      ))}
    </g>
  );

  switch (group) {
    case "clear":
      return <svg {...common}>{isDay ? sun(32, 32, 12) : moon(33, 31, 13)}</svg>;
    case "partly":
      return (
        <svg {...common}>
          {isDay ? sun(21, 21, 8.5) : moon(21, 19, 8)}
          {cloud("#F1F5FA")}
        </svg>
      );
    case "cloudy":
      return <svg {...common}>{cloud("#E8EDF4")}</svg>;
    case "fog":
      return (
        <svg {...common}>
          {cloud("#D7DEE7")}
          {[48, 54].map((y, i) => (
            <line
              key={y}
              x1={18 + i * 2}
              y1={y}
              x2={48 - i * 2}
              y2={y}
              stroke="rgba(255,255,255,.8)"
              strokeWidth={3}
              strokeLinecap="round"
            />
          ))}
        </svg>
      );
    case "rain":
      return (
        <svg {...common}>
          {cloud("#DDE5EE")}
          {drops}
        </svg>
      );
    case "snow":
      return (
        <svg {...common}>
          {cloud("#E8EDF4")}
          {flakes}
        </svg>
      );
    case "storm":
      return (
        <svg {...common}>
          {cloud("#B9C4D3")}
          <path
            d="M35 40 L27.5 51.5 h5.5 L30 61 L42.5 47 h-6 L39 40 Z"
            fill="#FFE066"
          />
        </svg>
      );
  }
}
