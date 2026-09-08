import { useEffect, useState } from "react";

// Número que conta de 0 até "to", pára um bocado no valor final, e
// recomeça — em loop, sempre. Usado no "10+" da tira de valores.
// Respeita "prefers-reduced-motion" (mostra logo o valor final,
// sem animar, para quem tem essa preferência activada).
export default function CountUp({ to = 10, suffix = "", duration = 1600, hold = 2200 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setValue(to);
      return undefined;
    }

    let rafId;
    let timeoutId;
    let cancelled = false;

    const runCycle = () => {
      const startTime = performance.now();

      const step = (now) => {
        if (cancelled) return;

        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        setValue(Math.round(progress * to));

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          timeoutId = window.setTimeout(() => {
            if (cancelled) return;
            setValue(0);
            timeoutId = window.setTimeout(runCycle, 400);
          }, hold);
        }
      };

      rafId = requestAnimationFrame(step);
    };

    runCycle();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
    };
  }, [to, duration, hold]);

  return (
    <>
      {value}
      {suffix}
    </>
  );
}
