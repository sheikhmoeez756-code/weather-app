// Maps an absolute temperature (°C) to a color on a cold→hot scale.
// Cold is blue; it warms through a neutral crossover into amber/orange/red,
// deliberately avoiding a muddy blue→yellow green blend.
const STOPS: [number, [number, number, number]][] = [
  [-15, [30, 58, 138]], // deep blue
  [-5, [37, 99, 235]], // blue
  [5, [59, 130, 246]], // blue
  [13, [56, 189, 248]], // sky blue
  [19, [125, 211, 252]], // light blue
  [22, [226, 232, 240]], // neutral crossover (keeps cool→warm clean)
  [26, [250, 204, 21]], // amber
  [32, [249, 115, 22]], // orange
  [40, [239, 68, 68]], // red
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
