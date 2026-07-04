"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

function supportsFinePointer() {
  return window.matchMedia("(pointer: fine)").matches && window.matchMedia("(min-width: 1024px)").matches;
}

/**
 * Soft light halo that trails the native cursor — like a flashlight moving
 * through the code rain. The native cursor stays visible; the halo just eases
 * behind it and brightens slightly over interactive elements.
 */
export default function Concept2Cursor() {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !supportsFinePointer()) return;

    const glow = glowRef.current;
    if (!glow) return;

    let targetX = -9999;
    let targetY = -9999;
    let x = -9999;
    let y = -9999;
    let scale = 1;
    let targetScale = 1;
    let frame = 0;
    let visible = false;

    function step() {
      frame = 0;
      // First movement snaps the halo to the pointer instead of easing in
      // from off-screen.
      if (x < -999) {
        x = targetX;
        y = targetY;
      }
      x += (targetX - x) * 0.14;
      y += (targetY - y) * 0.14;
      scale += (targetScale - scale) * 0.12;
      glow!.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;

      const settled =
        Math.abs(targetX - x) < 0.3 && Math.abs(targetY - y) < 0.3 && Math.abs(targetScale - scale) < 0.005;
      if (!settled) schedule();
    }

    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(step);
    }

    function handleMove(event: PointerEvent) {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        glow!.style.opacity = "1";
      }
      schedule();
    }

    function handleOver(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      const interactive = target?.closest("a, button, summary, input, textarea, select, [role='button']");
      targetScale = interactive ? 1.7 : 1;
      schedule();
    }

    function handleLeave() {
      visible = false;
      glow!.style.opacity = "0";
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerover", handleOver, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerover", handleOver);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return <div ref={glowRef} className="concept2-cursor-glow" aria-hidden="true" />;
}
