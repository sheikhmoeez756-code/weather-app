import { useMemo } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { WeatherGroup } from "../lib/weatherCodes";

interface Props {
  group: WeatherGroup;
  isDay: boolean;
}

// Deterministic pseudo-random so particle positions stay stable between
// renders (React re-renders often; we don't want the rain to "jump").
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** A soft, multi-lobe cloud silhouette built from overlapping ellipses. */
function Cloud({ style, opacity }: { style: CSSProperties; opacity: number }) {
  return (
    <svg
      width={200}
      height={96}
      viewBox="0 0 200 96"
      style={{ display: "block", opacity, ...style }}
    >
      <g fill="#fff">
        <ellipse cx="60" cy="62" rx="44" ry="30" />
        <ellipse cx="104" cy="50" rx="52" ry="38" />
        <ellipse cx="150" cy="62" rx="40" ry="28" />
        <rect x="30" y="56" width="140" height="34" rx="17" />
      </g>
    </svg>
  );
}

/**
 * Full-screen, non-interactive layer of weather-appropriate motion. Sits behind
 * the UI. Everything is CSS-animated so it's cheap and never blocks the thread.
 */
export default function AmbientEffects({ group, isDay }: Props) {
  const nodes = useMemo(() => {
    const rnd = seeded(group.length * 97 + (isDay ? 13 : 71));
    const out: ReactNode[] = [];

    // ── Clear / partly: glowing sun (day) or stars + shooting star (night) ──
    if (group === "clear" || group === "partly") {
      if (isDay) {
        out.push(
          <div
            key="sun-glow"
            className="absolute rounded-full"
            style={{
              top: "-16vh",
              right: "-8vw",
              width: "46vw",
              height: "46vw",
              background:
                "radial-gradient(circle,rgba(255,240,190,0.6) 0%,rgba(255,240,190,0.15) 42%,rgba(255,240,190,0) 70%)",
              animation: "wx-sun-pulse 7s ease-in-out infinite",
            }}
          />,
        );
      } else {
        for (let i = 0; i < 60; i++) {
          const big = rnd() > 0.85;
          out.push(
            <div
              key={`star-${i}`}
              className="absolute rounded-full bg-white"
              style={{
                left: `${rnd() * 100}%`,
                top: `${rnd() * 60}%`,
                width: big ? 3 : 2,
                height: big ? 3 : 2,
                animation: `wx-twinkle ${2 + rnd() * 3.5}s ${rnd() * 3}s ease-in-out infinite`,
              }}
            />,
          );
        }
        out.push(
          <div
            key="shooting-star"
            className="absolute"
            style={{
              left: "10%",
              top: "12%",
              width: 90,
              height: 2,
              borderRadius: 2,
              background:
                "linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.9))",
              boxShadow: "0 0 6px rgba(255,255,255,0.6)",
              animation: "wx-shoot 9s 3s ease-in infinite",
            }}
          />,
        );
      }
    }

    // ── Drifting clouds (more + denser as it gets cloudier) ──
    const cloudCfg: Partial<Record<WeatherGroup, [number, number]>> = {
      partly: [3, 0.5],
      cloudy: [6, 0.8],
      rain: [5, 0.6],
      storm: [5, 0.5],
      fog: [4, 0.4],
    };
    const cfg = cloudCfg[group];
    if (cfg) {
      const [count, op] = cfg;
      for (let i = 0; i < count; i++) {
        const scale = 0.7 + rnd() * 1.5;
        out.push(
          <div
            key={`cloud-${i}`}
            className="absolute left-0"
            style={{
              top: `${rnd() * 46 + 2}%`,
              transform: `scale(${scale})`,
              animation: `wx-cloud-across ${48 + rnd() * 55}s ${-rnd() * 90}s linear infinite`,
            }}
          >
            <div style={{ animation: `wx-bob ${5 + rnd() * 4}s ease-in-out infinite` }}>
              <Cloud style={{ filter: "blur(4px)" }} opacity={op * (0.6 + rnd() * 0.5)} />
            </div>
          </div>,
        );
      }
    }

    // ── Rain streaks ──
    if (group === "rain" || group === "storm") {
      const n = group === "storm" ? 70 : 54;
      for (let i = 0; i < n; i++) {
        out.push(
          <div
            key={`rain-${i}`}
            className="absolute"
            style={{
              left: `${rnd() * 100}%`,
              top: "-24px",
              width: 1.5,
              height: 10 + rnd() * 14,
              background:
                "linear-gradient(rgba(255,255,255,0),rgba(255,255,255,0.4))",
              animation: `wx-rain ${0.55 + rnd() * 0.7}s ${-rnd() * 2}s linear infinite`,
            }}
          />,
        );
      }
    }

    // ── Snowflakes ──
    if (group === "snow") {
      for (let i = 0; i < 44; i++) {
        const size = 2.5 + rnd() * 3;
        out.push(
          <div
            key={`snow-${i}`}
            className="absolute rounded-full"
            style={{
              left: `${rnd() * 100}%`,
              top: "-16px",
              width: size,
              height: size,
              background: `rgba(255,255,255,${0.5 + rnd() * 0.4})`,
              animation: `wx-snow ${5 + rnd() * 6}s ${-rnd() * 8}s linear infinite`,
            }}
          />,
        );
      }
    }

    // ── Lightning: a soft bluish flash from the top of the sky, plus a fainter,
    //    offset second flicker so storms feel alive rather than strobing white. ──
    if (group === "storm") {
      out.push(
        <div
          key="flash"
          className="absolute inset-x-0 top-0 h-[65vh]"
          style={{
            background:
              "linear-gradient(180deg, rgba(220,230,255,0.9) 0%, rgba(200,215,255,0.35) 32%, rgba(200,215,255,0) 62%)",
            animation: "wx-flash 7s infinite",
          }}
        />,
        <div
          key="flash2"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(70vw 40vh at 70% 8%, rgba(230,238,255,0.6), rgba(230,238,255,0) 60%)",
            animation: "wx-flash 7s 2.6s infinite",
          }}
        />,
      );
    }

    return out;
  }, [group, isDay]);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {nodes}
    </div>
  );
}
