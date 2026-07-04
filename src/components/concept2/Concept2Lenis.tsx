"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { isMobileViewport, prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Page-scoped Lenis smooth scroll wired into GSAP's ticker so ScrollTrigger
 * scrubbing stays in sync. Mounted only on /concept-2.
 */
export default function Concept2Lenis() {
  useEffect(() => {
    if (prefersReducedMotion() || isMobileViewport()) return;

    const lenis = new Lenis({
      lerp: 0.11,
      wheelMultiplier: 1,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
