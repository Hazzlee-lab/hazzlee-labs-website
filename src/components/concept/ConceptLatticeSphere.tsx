"use client";

import { useEffect, useRef, useState } from "react";
import { isMobileViewport, prefersReducedMotion } from "@/lib/motion";

type Point3D = { x: number; y: number; z: number };
type Edge = [number, number];

const POINT_COUNT = 130;
const NEIGHBOR_ANGLE_COS = Math.cos((16 * Math.PI) / 180);
const MAX_EDGES_PER_POINT = 3;
const FRAME_INTERVAL_MS = 1000 / 48;
const DPR_LIMIT = 1.6;
const BLUE = { r: 37, g: 99, b: 235 };
const CYAN = { r: 24, g: 224, b: 255 };

function buildSphere(count: number): Point3D[] {
  const points: Point3D[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    points.push({
      x: Math.cos(theta) * radiusAtY,
      y,
      z: Math.sin(theta) * radiusAtY,
    });
  }

  return points;
}

function buildEdges(points: Point3D[]): Edge[] {
  const edges: Edge[] = [];

  for (let i = 0; i < points.length; i++) {
    const candidates: Array<{ index: number; dot: number }> = [];

    for (let j = 0; j < points.length; j++) {
      if (i === j) continue;
      const a = points[i];
      const b = points[j];
      const dot = a.x * b.x + a.y * b.y + a.z * b.z;
      if (dot > NEIGHBOR_ANGLE_COS) candidates.push({ index: j, dot });
    }

    candidates.sort((a, b) => b.dot - a.dot);
    candidates.slice(0, MAX_EDGES_PER_POINT).forEach((candidate) => {
      const pair: Edge = i < candidate.index ? [i, candidate.index] : [candidate.index, i];
      if (!edges.some(([a, b]) => a === pair[0] && b === pair[1])) edges.push(pair);
    });
  }

  return edges;
}

export default function ConceptLatticeSphere() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [enableCanvas, setEnableCanvas] = useState(false);

  useEffect(() => {
    // window/matchMedia is unavailable during SSR, so this can only be
    // decided post-hydration; the initial server/client render always shows
    // the static fallback first.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!prefersReducedMotion()) setEnableCanvas(true);
  }, []);

  useEffect(() => {
    if (!enableCanvas) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx: CanvasRenderingContext2D = context;

    const mobile = isMobileViewport();
    const pointCount = mobile ? Math.round(POINT_COUNT * 0.6) : POINT_COUNT;
    const points = buildSphere(pointCount);
    const edges = buildEdges(points);

    let width = 0;
    let height = 0;
    let rotationY = 0;
    let wobble = 0;
    let animationFrame = 0;
    let lastDrawAt = 0;
    let isVisible = true;
    let isDocVisible = true;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    function resize() {
      const rect = canvas!.parentElement?.getBoundingClientRect();
      if (!rect) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_LIMIT);
      canvas!.width = Math.floor(width * dpr);
      canvas!.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function project(point: Point3D, cosY: number, sinY: number, cosX: number, sinX: number) {
      // Rotate around Y then X.
      const x1 = point.x * cosY + point.z * sinY;
      const z1 = -point.x * sinY + point.z * cosY;
      const y1 = point.y * cosX - z1 * sinX;
      const z2 = point.y * sinX + z1 * cosX;

      const focal = 2.6;
      const scale = focal / (focal + z2);
      const radius = Math.min(width, height) * 0.34;
      const cx = width / 2;
      const cy = height / 2;

      return {
        x: cx + x1 * radius * scale,
        y: cy + y1 * radius * scale,
        z: z2,
        scale,
      };
    }

    function draw(timestamp: number) {
      animationFrame = 0;
      if (!isVisible || !isDocVisible) return;

      if (lastDrawAt && timestamp - lastDrawAt < FRAME_INTERVAL_MS) {
        animationFrame = requestAnimationFrame(draw);
        return;
      }
      lastDrawAt = timestamp;

      rotationY += 0.0028;
      wobble += 0.0009;
      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      const cosY = Math.cos(rotationY + pointer.x * 0.35);
      const sinY = Math.sin(rotationY + pointer.x * 0.35);
      const tilt = Math.sin(wobble) * 0.12 + pointer.y * 0.22;
      const cosX = Math.cos(tilt);
      const sinX = Math.sin(tilt);

      ctx.clearRect(0, 0, width, height);

      const projected = points.map((point) => project(point, cosY, sinY, cosX, sinX));

      ctx.lineWidth = 1;
      edges.forEach(([a, b]) => {
        const pa = projected[a];
        const pb = projected[b];
        const depth = (pa.z + pb.z) / 2;
        const alpha = Math.max(0, Math.min(1, (depth + 1) / 2)) * 0.32;
        if (alpha < 0.02) return;
        ctx.strokeStyle = `rgba(${BLUE.r}, ${BLUE.g}, ${BLUE.b}, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      });

      projected.forEach((point) => {
        const depthT = Math.max(0, Math.min(1, (point.z + 1) / 2));
        const isForward = point.z > 0.35;
        const color = isForward ? CYAN : BLUE;
        const alpha = 0.25 + depthT * 0.65;
        const size = 1 + depthT * 1.9;

        if (isForward && !mobile) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = `rgba(${CYAN.r}, ${CYAN.g}, ${CYAN.b}, 0.65)`;
        }

        ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrame = requestAnimationFrame(draw);
    }

    function schedule() {
      if (!animationFrame && isVisible && isDocVisible) {
        animationFrame = requestAnimationFrame(draw);
      }
    }

    function handlePointerMove(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
    });
    resizeObserver.observe(canvas.parentElement ?? canvas);
    resize();

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? false;
        if (isVisible) schedule();
        else if (animationFrame) {
          cancelAnimationFrame(animationFrame);
          animationFrame = 0;
        }
      },
      { rootMargin: "64px 0px" },
    );
    visibilityObserver.observe(canvas);

    function handleDocVisibility() {
      isDocVisible = !document.hidden;
      if (isDocVisible) schedule();
    }
    document.addEventListener("visibilitychange", handleDocVisibility);

    if (!mobile) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
    }

    schedule();

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener("visibilitychange", handleDocVisibility);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [enableCanvas]);

  if (!enableCanvas) {
    return <div aria-hidden="true" className="concept-hero__canvas-fallback" />;
  }

  return (
    <div className="concept-hero__canvas-wrap" aria-hidden="true">
      <canvas ref={canvasRef} className="concept-hero__canvas" />
    </div>
  );
}
