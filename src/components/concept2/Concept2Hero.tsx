"use client";

import { useRef, type CSSProperties } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BrandHeaderLogo } from "@/components/BrandLogo";
import TrackedLink from "@/components/TrackedLink";
import { drawSignalField } from "@/lib/signal-field";
import { runScrollTriggerSetup } from "@/lib/scroll-trigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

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

// Proportions and angles from the HazzBooks header, without its app caption.
function HazzOrbit() {
  return (
    <svg className="concept2-hero__destination" viewBox="-120 -120 240 240" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#38bdf8" strokeWidth="0.8">
        <g className="concept2-hero__outer-track">
          <circle r="112" strokeOpacity=".24" strokeDasharray="1.5 2" />
          <circle cx="112" r="2.6" fill="#00d3f9" stroke="none" />
        </g>
        <g transform="rotate(-34)">
          <ellipse rx="110" ry="76" strokeOpacity=".55" />
          <circle cx="110" r="2.7" fill="#00d3f9" stroke="none" />
        </g>
        <g transform="rotate(38)">
          <ellipse rx="64" ry="107" strokeOpacity=".32" />
          <circle cx="64" r="2.2" fill="#00d3f9" stroke="none" />
        </g>
        <path d="M-89 -99h10m-5 -5v10 M101 71h10m-5 -5v10" strokeWidth="1.5" />
      </g>
      <image href="/hazzlee-icon.svg" x="-73" y="-73" width="146" height="146" transform="rotate(-8)" />
    </svg>
  );
}

export default function Concept2Hero() {
  const scope = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const root = scope.current;
      const canvas = canvasRef.current;
      const pin = pinRef.current;
      const ctx = canvas?.getContext("2d");
      if (!root || !pin || !canvas || !ctx) return;

      let progress = 0;
      let width = 0;
      let height = 0;
      const resize = () => {
        const bounds = canvas.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 3,
          Math.sqrt(8_000_000 / (bounds.width * bounds.height)));
        const px = Math.max(1, Math.round(bounds.width * dpr));
        const py = Math.max(1, Math.round(bounds.height * dpr));
        if (canvas.width === px && canvas.height === py && width === bounds.width && height === bounds.height) return;
        width = bounds.width;
        height = bounds.height;
        canvas.width = px;
        canvas.height = py;
        ctx.setTransform(px / width, 0, 0, py / height, 0, 0);
        drawSignalField(ctx, width, height, progress);
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      window.addEventListener("resize", resize);

      const media = gsap.matchMedia();
      media.add({
        wide: "(min-width: 640px)",
        narrow: "(max-width: 639px)",
        reduced: "(prefers-reduced-motion: reduce)",
      }, ({ conditions }) => {
        progress = 0;
        pin.style.removeProperty("--dive");
        drawSignalField(ctx, width, height, 0);
        if (conditions?.reduced) return;
        const pinned = !!conditions?.wide;
        return runScrollTriggerSetup(() => {
          const paint = ({ progress: p }: ScrollTrigger) => {
            const next = Math.round((pinned ? p : p * 0.32) * 10000) / 10000;
            if (next === progress) return;
            progress = next;
            drawSignalField(ctx, width, height, progress);
            if (pinned) pin.style.setProperty("--dive", String(next));
          };
          const trigger = ScrollTrigger.create({
            trigger: root,
            pin: pinned ? pin : false,
            start: "top top",
            end: pinned ? "+=200%" : "bottom top",
            anticipatePin: pinned ? 1 : 0,
            refreshPriority: 1,
            onUpdate: paint,
            onRefresh: paint,
          });
          return () => trigger.kill();
        });
      });
      return () => {
        media.revert();
        observer.disconnect();
        window.removeEventListener("resize", resize);
        pin.style.removeProperty("--dive");
      };
    },
    { scope },
  );

  return (
    <section id="top" ref={scope} className="concept2-hero" aria-label="Hazzlee Labs cinematic hero">
      <div ref={pinRef} className="concept2-hero__pin">
        <div className="concept2-hero__media" aria-hidden="true">
          <canvas ref={canvasRef} className="concept2-hero__canvas" />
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

        <div className="concept2-hero__stage">
          <HazzOrbit />
          <div className="concept2-hero__content">
            <h1 className="concept2-hero__title">
              <KineticRow text="HAZZLEE" baseDelay={0} />
              <KineticRow text="LABS" accent baseDelay={10} />
            </h1>
            <p className="concept2-hero__copy">
              Intelligent systems for practical business outcomes.
            </p>
          </div>
        </div>

        <div className="concept2-hero__scroll-cue" aria-hidden="true">
          <span />
          scroll to explore
        </div>
        <div className="concept2-hero__legend" aria-hidden="true">
          <span><b>CALL SIGN</b> / HAZZLEE LABS</span>
          <span className="concept2-hero__scale">Z-AXIS <i /></span>
        </div>
      </div>
    </section>
  );
}
