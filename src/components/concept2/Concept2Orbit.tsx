"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { createFrameSequence, fitCanvasToParent, type FrameSequence } from "@/lib/frame-sequence";
import { prefersReducedMotion } from "@/lib/motion";
import { runScrollTriggerSetup } from "@/lib/scroll-trigger";
import { concept2OrbitSteps } from "@/lib/concept2-content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CLIP2_FRAMES = 97;

export default function Concept2Orbit() {
  const scope = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [mode, setMode] = useState<"pending" | "scrub" | "video" | "static">("pending");
  const activeStep = concept2OrbitSteps[activeIndex];
  const total = concept2OrbitSteps.length;

  useEffect(() => {
    if (prefersReducedMotion()) {
      setMode("static");
    } else if (window.matchMedia("(min-width: 1024px)").matches) {
      // Desktop keeps the pinned scroll-scrub; touch viewports get a docked
      // looping video with the steps scrolling naturally beneath it.
      setMode("scrub");
    } else {
      setMode("video");
    }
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
        sequence = createFrameSequence(canvas, "/concept2/clip2", CLIP2_FRAMES);
        const seq = sequence;
        void seq.start();

        const pin = root.querySelector<HTMLElement>(".concept2-orbit__pin");
        if (!pin) return undefined;

        const st = ScrollTrigger.create({
          trigger: root,
          pin,
          start: "top top",
          end: "+=500%",
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            seq.draw(self.progress);
            pin.style.setProperty("--orbit", self.progress.toFixed(4));

            const index = Math.min(total - 1, Math.floor(self.progress * total));
            if (index !== activeIndexRef.current) {
              activeIndexRef.current = index;
              setActiveIndex(index);
            }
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

  return (
    <section id="system" ref={scope} className="concept2-orbit" aria-labelledby="concept2-orbit-title">
      {mode === "scrub" || mode === "pending" ? (
        <div className="sr-only">
          <h2 id="concept2-orbit-title">The system expands around the same core</h2>
          {concept2OrbitSteps.map((step) => (
            <article key={step.id}>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="concept2-orbit__fallback-intro">
          <span className="concept-eyebrow">Then expand</span>
          <h2 id="concept2-orbit-title">The system expands around the same core.</h2>
        </div>
      )}

      {mode === "scrub" || mode === "pending" ? (
        <div className="concept2-orbit__pin" aria-hidden="true">
          <div
            className="concept2-orbit__media"
            style={{ backgroundImage: "url(/concept2/clip2-poster.webp)", backgroundSize: "cover", backgroundPosition: "center" }}
          >
            {mode === "scrub" && <canvas ref={canvasRef} className="concept2-orbit__canvas" />}
          </div>
          <div className="concept2-orbit__vignette" />

          <div className="concept2-orbit__panel" key={activeStep.id}>
            <p className="concept2-orbit__label">{activeStep.label}</p>
            <h3 className="concept2-orbit__title">{activeStep.title}</h3>
            <p className="concept2-orbit__body">{activeStep.body}</p>
            <span className="concept2-orbit__tag">{activeStep.tag}</span>
          </div>

          <div className="concept2-orbit__progress">
            {concept2OrbitSteps.map((step, index) => (
              <i key={step.id} className={index <= activeIndex ? "is-complete" : ""}>
                {step.number}
              </i>
            ))}
          </div>
        </div>
      ) : (
        <div className="concept2-orbit__fallback">
          <div className="concept2-orbit__fallback-media" aria-hidden="true">
            {mode === "video" ? (
              <video
                src="/concept2/clip2-mobile.mp4"
                poster="/concept2/clip2-poster.webp"
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <div
                className="concept2-orbit__fallback-poster"
                style={{ backgroundImage: "url(/concept2/clip2-poster.webp)" }}
              />
            )}
          </div>
          <div className="concept2-orbit__fallback-steps">
            {concept2OrbitSteps.map((step) => (
              <article key={step.id} className="concept2-orbit__fallback-step">
                <div className="concept2-orbit__fallback-head">
                  <span className="concept2-orbit__fallback-num">{step.number}</span>
                  <span className="concept2-orbit__fallback-kicker">{step.shortLabel}</span>
                </div>
                <h3 className="concept2-orbit__title">{step.title}</h3>
                <p className="concept2-orbit__body">{step.body}</p>
                <span className="concept2-orbit__tag">{step.tag}</span>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
