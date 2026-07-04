"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BrandHeaderLogo } from "@/components/BrandLogo";
import TrackedLink from "@/components/TrackedLink";
import { createFrameSequence, fitCanvasToParent, type FrameSequence } from "@/lib/frame-sequence";
import { isMobileViewport, prefersReducedMotion } from "@/lib/motion";
import { runScrollTriggerSetup } from "@/lib/scroll-trigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CLIP1_FRAMES = 97;

const navLinks = [
  { href: "#modules", label: "Entry Modules" },
  { href: "#system", label: "System" },
  { href: "#founder", label: "Founder" },
  { href: "#contact", label: "Contact" },
];

function KineticRow({ text, accent = false, baseDelay = 0 }: { text: string; accent?: boolean; baseDelay?: number }) {
  const letters = Array.from(text);

  return (
    <span className={`concept2-hero__title-row ${accent ? "concept2-hero__title-row--accent" : ""}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {letters.map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            className="concept2-hero__letter"
            style={{ "--i": baseDelay + index } as CSSProperties}
          >
            {letter === " " ? "\u00A0" : letter}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function Concept2Hero() {
  const scope = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<"pending" | "scrub" | "video" | "static">("pending");

  useEffect(() => {
    if (prefersReducedMotion()) {
      setMode("static");
    } else if (isMobileViewport()) {
      setMode("video");
    } else {
      setMode("scrub");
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
        sequence = createFrameSequence(canvas, "/concept2/clip1", CLIP1_FRAMES);
        const seq = sequence;
        void seq.start();

        const pin = root.querySelector<HTMLElement>(".concept2-hero__pin");
        if (!pin) return undefined;

        const st = ScrollTrigger.create({
          trigger: root,
          pin,
          start: "top top",
          end: "+=200%",
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            seq.draw(self.progress);
            pin.style.setProperty("--dive", self.progress.toFixed(4));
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
    <section id="top" ref={scope} className="concept2-hero" aria-label="Hazzlee Labs cinematic hero">
      <div className="concept2-hero__pin">
        <div
          className="concept2-hero__media"
          aria-hidden="true"
          style={{ backgroundImage: "url(/concept2/clip1-poster.webp)", backgroundSize: "cover", backgroundPosition: "center" }}
        >
          {mode === "scrub" && <canvas ref={canvasRef} className="concept2-hero__canvas" />}
          {mode === "video" && (
            <video
              className="concept2-hero__video"
              src="/concept2/clip1-mobile.mp4"
              poster="/concept2/clip1-poster.webp"
              autoPlay
              muted
              loop
              playsInline
            />
          )}
          {(mode === "static" || mode === "pending") && (
            <div
              className="concept2-hero__poster"
              style={{ backgroundImage: "url(/concept2/clip1-poster.webp)" }}
            />
          )}
        </div>
        <div className="concept2-hero__vignette" aria-hidden="true" />
        <div className="concept2-hero__exit" aria-hidden="true" />

        <header className="concept2-hero__header">
          <Link href="/" className="inline-flex items-center" aria-label="Hazzlee Labs home">
            <BrandHeaderLogo />
          </Link>
          <nav className="concept2-hero__nav" aria-label="Concept sections">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <TrackedLink
            href="#contact"
            analyticsLocation="concept2_header"
            analyticsLabel="Start a build"
            className="magnetic-button inline-flex rounded-xl px-4 py-2 text-sm font-semibold text-white"
          >
            <span>Start a build</span>
          </TrackedLink>
        </header>

        <div className="concept2-hero__content">
          <h1 className="concept2-hero__title">
            <KineticRow text="HAZZLEE" baseDelay={0} />
            <KineticRow text="LABS" accent baseDelay={10} />
          </h1>

          <p className="concept2-hero__copy">
            Intelligent systems for practical business outcomes.
          </p>
        </div>

        <div className="concept2-hero__scroll-cue" aria-hidden="true">
          <span />
          scroll
        </div>
      </div>
    </section>
  );
}
