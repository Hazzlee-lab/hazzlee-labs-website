"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { runScrollTriggerSetup } from "@/lib/scroll-trigger";
import { concept2OrbitSteps } from "@/lib/concept2-content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Concept2Orbit() {
  const scope = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeIndexRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = concept2OrbitSteps[activeIndex];
  const total = concept2OrbitSteps.length;

  useGSAP(
    () => {
      const root = scope.current;
      const canvas = canvasRef.current;
      const pin = root?.querySelector<HTMLElement>(".concept2-orbit__pin");
      if (!root || !canvas || !pin) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) { root.dataset.noScene = ""; return; }

      let render: ReturnType<typeof import("@/lib/system-orbit").createSystemOrbit> | undefined;
      let disposed = false, compact = true, width = 0, height = 0, progress = 0, copyGutter = 0;
      const draw = () => render?.(width, height, progress, compact, copyGutter);
      const resize = () => {
        const bounds = canvas.getBoundingClientRect();
        if (!render || !bounds.width || !bounds.height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5, Math.sqrt(7_000_000 / (bounds.width * bounds.height)));
        const px = Math.max(1, Math.round(bounds.width * dpr)), py = Math.max(1, Math.round(bounds.height * dpr));
        const copy = compact ? null : pin.querySelector<HTMLElement>(".concept2-orbit__panel");
        const gutter = copy ? copy.offsetLeft + copy.offsetWidth + 12 : 0;
        if (width === bounds.width && height === bounds.height && canvas.width === px && canvas.height === py && gutter === copyGutter) return;
        copyGutter = gutter;
        width = bounds.width; height = bounds.height;
        canvas.width = px; canvas.height = py;
        ctx.setTransform(px / width, 0, 0, py / height, 0, 0);
        draw();
      };
      const sizeObserver = new ResizeObserver(resize);
      sizeObserver.observe(canvas);
      window.addEventListener("resize", resize);
      const media = gsap.matchMedia();
      const near = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        void import("@/lib/system-orbit").then(({ createSystemOrbit }) => {
          if (disposed) return;
          render = createSystemOrbit(ctx);
          resize();
        }).catch(() => {
          if (disposed) return;
          media.revert();
          root.dataset.noScene = "";
          ScrollTrigger.refresh();
        });
      }, { rootMargin: "900px 0px" });
      near.observe(root);
      media.add({
        all: "all",
        desktop: "(min-width: 1100px) and (min-aspect-ratio: 6/5) and (hover: hover) and (pointer: fine)",
        reduced: "(prefers-reduced-motion: reduce)",
      }, ({ conditions }) => {
        compact = !conditions?.desktop || !!conditions?.reduced;
        root.toggleAttribute("data-scrub", !compact);
        const paint = (p: number, force = false) => {
          if (progress === p && !force) return;
          progress = p;
          const index = Math.min(total - 1, Math.floor(p * total));
          if (index !== activeIndexRef.current) {
            activeIndexRef.current = index;
            setActiveIndex(index);
          }
          draw();
        };
        resize(); paint(0, true);
        const stop = conditions?.reduced ? undefined : runScrollTriggerSetup(() => {
          const update = (s: ScrollTrigger) => paint(s.progress);
          const trigger = ScrollTrigger.create({
            ...(compact
              ? { trigger: pin, start: "top 80%", end: "bottom 18%" }
              : { trigger: root, pin, start: "top top", end: `+=${total * 100}%`, anticipatePin: 1 }),
            invalidateOnRefresh: true, onUpdate: update, onRefresh: update,
          });
          return () => trigger.kill();
        });
        return () => { stop?.(); root.removeAttribute("data-scrub"); };
      });
      return () => {
        disposed = true; near.disconnect(); sizeObserver.disconnect();
        window.removeEventListener("resize", resize); media.revert(); delete root.dataset.noScene;
      };
    },
    { scope },
  );

  return (
    <section id="system" ref={scope} className="concept2-orbit" aria-labelledby="concept2-orbit-title">
      <div className="concept2-orbit__fallback-intro">
        <span className="concept-eyebrow">Then expand</span>
        <h2 id="concept2-orbit-title">The system expands around the same core.</h2>
      </div>
      <div className="concept2-orbit__pin" aria-hidden="true">
        <canvas ref={canvasRef} className="concept2-orbit__canvas" />
        <div className="concept2-orbit__vignette" />
        <div className="concept2-orbit__panel" key={activeStep.id}>
          <p className="concept2-orbit__label">{activeStep.label}</p>
          <h3 className="concept2-orbit__title">{activeStep.title}</h3>
          <p className="concept2-orbit__body">{activeStep.body}</p>
          <span className="concept2-orbit__tag">{activeStep.tag}</span>
        </div>
        <div className="concept2-orbit__progress">
          {concept2OrbitSteps.map((step, index) => (
            <i key={step.id} className={index <= activeIndex ? "is-complete" : ""}>{step.number}</i>
          ))}
        </div>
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
    </section>
  );
}
