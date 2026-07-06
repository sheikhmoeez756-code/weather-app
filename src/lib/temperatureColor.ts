// Maps an absolute temperature (°C) to a color on a cold→hot scale. Used so the
// 7-day bars can be fully filled yet still convey how warm each day is.
const STOPS: [number, [number, number, number]][] = [
  [-10, [79, 110, 216]], // deep blue
  [0, [91, 141, 239]], // blue
  [10, [56, 189, 248]], // sky
  [18, [52, 211, 153]], // teal-green
  [24, [250, 204, 21]], // amber
  [30, [251, 146, 60]], // orange
  [38, [239, 68, 68]], // red
];

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

/** Returns a CSS rgb() string for the given Celsius temperature. */
export function temperatureColor(celsius: number): string {
  if (celsius <= STOPS[0][0]) return `rgb(${STOPS[0][1].join(",")})`;
  const last = STOPS[STOPS.length - 1];
  if (celsius >= last[0]) return `rgb(${last[1].join(",")})`;

  for (let i = 0; i < STOPS.length - 1; i++) {
    const [t0, c0] = STOPS[i];
    const [t1, c1] = STOPS[i + 1];
    if (celsius >= t0 && celsius <= t1) {
      const t = (celsius - t0) / (t1 - t0);
      return `rgb(${lerp(c0[0], c1[0], t)},${lerp(c0[1], c1[1], t)},${lerp(c0[2], c1[2], t)})`;
    }
  }
  return `rgb(${last[1].join(",")})`;
}
