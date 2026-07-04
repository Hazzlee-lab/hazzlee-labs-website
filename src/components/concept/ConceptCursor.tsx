"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

function supportsFinePointer() {
  return window.matchMedia("(pointer: fine)").matches && window.matchMedia("(min-width: 1024px)").matches;
}

export default function ConceptCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !supportsFinePointer()) return;

    const page = document.querySelector<HTMLElement>(".concept-page");
    const cursor = cursorRef.current;
    const coord = coordRef.current;
    if (!page || !cursor || !coord) return;

    page.classList.add("concept-cursor-enabled");
    let frame = 0;
    let targetX = -9999;
    let targetY = -9999;
    let active = false;

    function render() {
      frame = 0;
      if (!cursor || !coord) return;
      cursor.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      coord.textContent = `X:${String(Math.max(0, Math.round(targetX))).padStart(4, "0")} Y:${String(Math.max(0, Math.round(targetY))).padStart(4, "0")}`;
    }

    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(render);
    }

    function handleMove(event: PointerEvent) {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!active) {
        active = true;
        cursor?.classList.add("is-active");
      }
      schedule();
    }

    function handleLeave() {
      active = false;
      cursor?.classList.remove("is-active");
    }

    function handleOver(event: PointerEvent) {
      const target = event.target as HTMLElement | null;
      const interactive = target?.closest("a, button, summary, input, textarea, select, [role='button']");
      cursor?.classList.toggle("is-interactive", Boolean(interactive));
    }

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerover", handleOver, { passive: true });
    window.addEventListener("pointerleave", handleLeave);
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      page.classList.remove("concept-cursor-enabled");
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerover", handleOver);
      window.removeEventListener("pointerleave", handleLeave);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <div ref={cursorRef} className="concept-cursor" aria-hidden="true">
      <span className="concept-cursor__ring" />
      <span className="concept-cursor__dot" />
      <span ref={coordRef} className="concept-cursor__coord">X:0000 Y:0000</span>
    </div>
  );
}
