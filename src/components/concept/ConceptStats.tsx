"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { conceptStats } from "@/lib/concept-content";

const COUNT_DURATION_MS = 1100;

function easeOutQuad(t: number) {
  return 1 - (1 - t) * (1 - t);
}

function StatCounter({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  // Always start at 0 so server and client render identically on the first
  // pass; prefersReducedMotion() depends on `window` and can only be
  // evaluated safely after hydration, inside the effect below.
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    let animationFrame = 0;
    let played = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || played) return;
          played = true;
          const start = performance.now();

          function step(timestamp: number) {
            const progress = Math.min(1, (timestamp - start) / COUNT_DURATION_MS);
            setDisplay(Math.round(easeOutQuad(progress) * value));
            if (progress < 1) animationFrame = requestAnimationFrame(step);
          }

          animationFrame = requestAnimationFrame(step);
          observer.disconnect();
        });
      },
      { threshold: 0.5 },
    );

    observer.observe(node);
    return () => {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
    };
  }, [value]);

  return (
    <div ref={ref} className="concept-stat">
      <p className="concept-stat__value">
        {display}
        {suffix}
      </p>
      <p className="concept-stat__label">{label}</p>
    </div>
  );
}

export default function ConceptStats() {
  return (
    <div className="concept-stats">
      {conceptStats.map((stat) => (
        <StatCounter key={stat.label} value={stat.value} suffix={stat.suffix} label={stat.label} />
      ))}
    </div>
  );
}
