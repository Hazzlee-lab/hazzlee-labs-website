"use client";

import { useEffect, useRef } from "react";
import TrackedLink from "@/components/TrackedLink";
import { prefersReducedMotion } from "@/lib/motion";
import { conceptFounderSignals } from "@/lib/concept-content";

const GRID_COLS = 16;
const GRID_ROWS = 20;
const REVEAL_DURATION_MS = 1500;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function ConceptFounder() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return;

    if (prefersReducedMotion()) {
      canvas.style.display = "none";
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cellW = 0;
    let cellH = 0;
    const thresholds: number[] = [];

    for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
      thresholds.push(Math.random());
    }

    function resize() {
      const rect = frame!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      canvas!.width = Math.floor(width * dpr);
      canvas!.height = Math.floor(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cellW = width / GRID_COLS;
      cellH = height / GRID_ROWS;
      paint(0);
    }

    function paint(progress: number) {
      ctx!.clearRect(0, 0, width, height);
      for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
          const index = row * GRID_COLS + col;
          const threshold = thresholds[index];
          if (progress >= threshold) continue;

          const remaining = 1 - Math.min(1, (progress + 0.001) / Math.max(threshold, 0.001));
          ctx!.fillStyle = `rgba(5, 13, 26, ${0.94 * remaining + 0.06})`;
          ctx!.fillRect(col * cellW, row * cellH, cellW + 0.5, cellH + 0.5);

          if (remaining > 0.3) {
            ctx!.fillStyle = `rgba(24, 224, 255, ${0.18 * remaining})`;
            ctx!.fillRect(col * cellW, row * cellH, cellW * 0.3, cellH);
          }
        }
      }
    }

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(frame);

    let animationFrame = 0;
    let startedAt = 0;
    let played = false;

    function step(timestamp: number) {
      if (!startedAt) startedAt = timestamp;
      const progress = easeOutCubic(Math.min(1, (timestamp - startedAt) / REVEAL_DURATION_MS));
      paint(progress);
      if (progress < 1) {
        animationFrame = requestAnimationFrame(step);
      } else {
        canvas!.style.display = "none";
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !played) {
            played = true;
            animationFrame = requestAnimationFrame(step);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.35 },
    );
    observer.observe(frame);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      observer.disconnect();
    };
  }, []);

  return (
    <section id="founder" data-section-label="Founder" className="concept-section">
      <div className="concept-founder">
        <div>
          <span className="concept-eyebrow">Deploy // founder-led</span>
          <h2 className="concept-section__title">I&apos;m Andrew Hazzlee, the person behind the work.</h2>
          <p className="concept-section__body">
            Hazzlee Labs is intentionally small and hands-on. I work directly with clients to clarify the messy
            thing, choose the useful first move, and design, build, fix, or automate the parts that need a real
            technical owner.
          </p>
          <div className="concept-founder__signals">
            {conceptFounderSignals.map((signal) => (
              <p key={signal} className="concept-founder__signal">
                {signal}
              </p>
            ))}
          </div>
          <TrackedLink
            href="#contact"
            analyticsLocation="concept_founder"
            analyticsLabel="Open a work request"
            className="magnetic-button mt-8 inline-flex rounded-xl px-6 py-3 text-sm font-bold text-white"
          >
            <span>Open a work request</span>
          </TrackedLink>
        </div>

        <div ref={frameRef} className="concept-founder__frame">
          <div className="concept-founder__photo" />
          <canvas ref={canvasRef} className="concept-founder__veil" aria-hidden="true" />
          <div className="concept-founder__glow" aria-hidden="true" />
          <p className="concept-founder__tagline">
            One technical thread from first conversation to shipped improvement, led by Andrew Hazzlee.
          </p>
        </div>
      </div>
    </section>
  );
}
