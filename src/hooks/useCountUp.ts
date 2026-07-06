import { useEffect, useRef, useState } from "react";

/**
 * Smoothly animates a number toward `target` whenever it changes (ease-out
 * cubic). Used to make the hero temperature "count up" on load and on change.
 */
export function useCountUp(target: number, durationMs = 1000): number {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  const frameRef = useRef<number>();

  useEffect(() => {
    const from = fromRef.current;
    const start = performance.now();
    cancelAnimationFrame(frameRef.current ?? 0);

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = from + (target - from) * eased;
      setValue(current);
      fromRef.current = current;
      if (p < 1) frameRef.current = requestAnimationFrame(tick);
      else fromRef.current = target;
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current ?? 0);
  }, [target, durationMs]);

  return value;
}
