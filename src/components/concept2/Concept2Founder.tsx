"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import TrackedLink from "@/components/TrackedLink";
import { createFrameSequence, fitCanvasToParent, type FrameSequence } from "@/lib/frame-sequence";
import { prefersReducedMotion } from "@/lib/motion";
import { runScrollTriggerSetup } from "@/lib/scroll-trigger";
import { concept2FounderSignals } from "@/lib/concept2-content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CLIP3_FRAMES = 97;

function FounderDetails({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <p className="concept2-founder__body">
        Hazzlee Labs is intentionally small and hands-on. I work directly with clients to clarify the messy
        thing, choose the useful first move, and design, build, fix, or automate the parts that need a real
        technical owner.
      </p>
      <div className="concept2-founder__signals">
        {concept2FounderSignals.map((signal) => (
          <p key={signal} className="concept2-founder__signal">
            {signal}
          </p>
        ))}
      </div>
      <TrackedLink
        href="#contact"
        analyticsLocation="concept2_founder"
        analyticsLabel="Open a work request"
        className="magnetic-button mt-8 inline-flex rounded-xl px-6 py-3 text-sm font-bold text-white"
      >
        <span>Open a work request</span>
      </TrackedLink>
    </div>
  );
}

export default function Concept2Founder() {
  const scope = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<"pending" | "scrub" | "static">("pending");

  useEffect(() => {
    setMode(prefersReducedMotion() ? "static" : "scrub");
  }, []);

  useGSAP(
    () => {
      if (mode !== "scrub") return;
      const root = scope.current;
      const canvas = canvasRef.current;
      if (!root || !canvas) return;

      let sequence: FrameSequence | null = null;

      return runScrollTriggerSetup(() => {
        fitCanvasToParent(canvas);
        sequence = createFrameSequence(canvas, "/concept2/clip3", CLIP3_FRAMES);
        const seq = sequence;
        void seq.start();

        const pin = root.querySelector<HTMLElement>(".concept2-founder__pin");
        if (!pin) return undefined;

        const st = ScrollTrigger.create({
          trigger: pin,
          pin,
          start: "top top",
          // Phones get a shorter dwell so the effect stays snappy on flick
          // scrolling; desktop keeps the longer cinematic hold.
          end: () => (window.innerWidth < 1024 ? "+=130%" : "+=180%"),
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            seq.draw(self.progress);
            // Drives the code-dissolve veil: 1 = fully coded, 0 = fully real.
            pin.style.setProperty("--materialize", self.progress.toFixed(4));
          },
          onRefresh: (self) => {
            fitCanvasToParent(canvas);
            seq.draw(self.progress);
          },
        });

        const handleResize = () => {
          if (fitCanvasToParent(canvas)) seq.redraw();
        };
        window.addEventListener("resize", handleResize, { passive: true });

        return () => {
          window.removeEventListener("resize", handleResize);
          st.kill();
          seq.destroy();
        };
      });
    },
    { scope, dependencies: [mode] },
  );

  if (mode === "static") {
    return (
      <section id="founder" className="concept2-founder concept2-founder--flow">
        <div className="concept2-founder__grid">
          <div className="concept2-founder__copy">
            <span className="concept-eyebrow">Materialize // founder-led</span>
            <h2 className="concept2-founder__heading">I&apos;m Andrew Hazzlee, the person behind the work.</h2>
            <FounderDetails />
          </div>
          <div className="concept2-founder__frame">
            <div
              className="concept2-founder__poster"
              style={{ backgroundImage: "url(/concept2/clip3-poster.webp)" }}
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="founder" ref={scope} className="concept2-founder">
      <div className="concept2-founder__pin">
        <div className="concept2-founder__grid">
          <div className="concept2-founder__copy">
            <span className="concept-eyebrow">Materialize // founder-led</span>
            <h2 className="concept2-founder__heading">I&apos;m Andrew Hazzlee, the person behind the work.</h2>
            {/* Hidden inside the pin on small screens; shown after the pin instead. */}
            <FounderDetails className="concept2-founder__details-inline" />
          </div>
          <div
            className="concept2-founder__frame"
            style={{ backgroundImage: "url(/concept2/clip3-poster.webp)", backgroundSize: "cover", backgroundPosition: "center" }}
          >
            <canvas ref={canvasRef} className="concept2-founder__canvas" aria-hidden="true" />
            <div className="concept2-founder__veil" aria-hidden="true" />
            <div className="concept2-founder__scanline" aria-hidden="true" />
            <p className="concept2-founder__tagline">
              One technical thread from first conversation to shipped improvement.
            </p>
          </div>
        </div>
      </div>

      {/* Compact-viewport continuation: the copy that doesn't fit inside the
          pinned viewport lands right after the materialize effect. */}
      <div className="concept2-founder__details-after">
        <FounderDetails />
      </div>
    </section>
  );
}
