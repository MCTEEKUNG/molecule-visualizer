"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts smoothly from the previous value to the new one and briefly glows on
 * change — gives the readouts an "instrument" feel. Respects reduced-motion.
 */
export default function AnimatedNumber({ value, className = "" }: { value: number; className?: string }) {
  const [display, setDisplay] = useState(value);
  const [flash, setFlash] = useState(false);
  const prev = useRef(value);
  const raf = useRef(0);

  useEffect(() => {
    const from = prev.current;
    const to = value;
    prev.current = value;
    if (from === to) return;

    setFlash(true);
    const flashTimer = setTimeout(() => setFlash(false), 480);

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setDisplay(to);
      return () => clearTimeout(flashTimer);
    }

    const dur = 440;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(flashTimer);
    };
  }, [value]);

  return (
    <span
      className={`tabular-nums transition-[text-shadow,filter] duration-300 ${
        flash ? "[text-shadow:0_0_14px_var(--reactive-glow)]" : ""
      } ${className}`}
    >
      {display}
    </span>
  );
}
