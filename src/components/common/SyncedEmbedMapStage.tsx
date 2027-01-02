"use client";

import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface SyncedEmbedMapStageProps {
  iframeKey: string;
  src: string;
  title: string;
  /** Optional SVG circuit overlay that moves and zooms in 100% lockstep with the satellite map */
  children?: ReactNode;
  className?: string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 2.4;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Renders a Google Maps satellite embed iframe with:
 * 1) Symmetric 96px edge overscan cropping Google's built-in "Open in Maps" card and directional/zoom chrome
 *    while preserving the exact (50%, 50%) center pixel alignment with any SVG track overlay.
 * 2) `pointer-events-none` on the iframe + a unified drag/pinch/zoom transform wrapping BOTH the iframe and
 *    SVG track overlay so the map and circuit NEVER drift apart on mobile touchscreens.
 * 3) Pan bounds derived strictly from `(scale - 1) * containerSize / 2` so Google's cropped outer UI
 *    can NEVER be dragged back into view.
 */
export function SyncedEmbedMapStage({
  iframeKey,
  src,
  title,
  children,
  className,
}: SyncedEmbedMapStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const gestureRef = useRef<{
    mode: "drag" | "pinch";
    startX: number;
    startY: number;
    startDist: number;
    originX: number;
    originY: number;
    originScale: number;
  } | null>(null);

  const clampPan = (x: number, y: number, scale: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    const width = rect?.width ?? 400;
    const height = rect?.height ?? 360;
    // Keep cropped outer 96px iframe edges permanently outside the visible viewport
    const maxX = Math.max(0, Math.floor(((scale - 1) * width) / 2));
    const maxY = Math.max(0, Math.floor(((scale - 1) * height) / 2));
    return {
      x: clamp(x, -maxX, maxX),
      y: clamp(y, -maxY, maxY),
      scale,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const [p1, p2] = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      gestureRef.current = {
        mode: "pinch",
        startX: (p1.x + p2.x) / 2,
        startY: (p1.y + p2.y) / 2,
        startDist: Math.max(1, dist),
        originX: transform.x,
        originY: transform.y,
        originScale: transform.scale,
      };
    } else if (activePointersRef.current.size === 1) {
      gestureRef.current = {
        mode: "drag",
        startX: e.clientX,
        startY: e.clientY,
        startDist: 1,
        originX: transform.x,
        originY: transform.y,
        originScale: transform.scale,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gestureRef.current;
    if (!g) return;

    if (g.mode === "pinch" && activePointersRef.current.size >= 2) {
      const [p1, p2] = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const nextScale = Number(
        clamp(g.originScale * (dist / g.startDist), MIN_SCALE, MAX_SCALE).toFixed(2)
      );
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      setTransform(
        clampPan(
          g.originX + (midX - g.startX),
          g.originY + (midY - g.startY),
          nextScale
        )
      );
      return;
    }

    if (g.mode === "drag") {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      setTransform((prev) =>
        clampPan(g.originX + dx, g.originY + dy, prev.scale)
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size === 0) {
      gestureRef.current = null;
    } else if (activePointersRef.current.size === 1) {
      const [remaining] = Array.from(activePointersRef.current.values());
      gestureRef.current = {
        mode: "drag",
        startX: remaining.x,
        startY: remaining.y,
        startDist: 1,
        originX: transform.x,
        originY: transform.y,
        originScale: transform.scale,
      };
    }
  };

  const zoomBy = (delta: number) => {
    setTransform((prev) => {
      const nextScale = Number(
        clamp(prev.scale + delta, MIN_SCALE, MAX_SCALE).toFixed(2)
      );
      if (nextScale <= MIN_SCALE) return { x: 0, y: 0, scale: MIN_SCALE };
      return clampPan(prev.x, prev.y, nextScale);
    });
  };

  return (
    <div
      ref={stageRef}
      className={cn(
        "relative h-full w-full overflow-hidden touch-none select-none",
        transform.scale > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-default",
        className
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Unified locked transform stage: Satellite map + SVG track ALWAYS move & zoom together */}
      <div
        className="relative h-full w-full will-change-transform"
        style={{
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scale})`,
          transformOrigin: "center center",
        }}
      >
        <iframe
          key={iframeKey}
          src={src}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          tabIndex={-1}
          className="pointer-events-none absolute -top-[96px] -right-[96px] -bottom-[96px] -left-[96px] h-[calc(100%+192px)] w-[calc(100%+192px)] border-0 select-none"
        />
        {children}
      </div>

      {/* Minimal lockstep zoom controls (+/-) without any arrow pad or Open-in-Maps button */}
      <div
        className="absolute right-2.5 bottom-14 z-20 flex flex-col overflow-hidden rounded-md border border-white/20 bg-f1-carbon/90 text-white shadow-md backdrop-blur sm:bottom-12"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => zoomBy(0.35)}
          aria-label="Zoom in"
          className="flex h-7 w-7 cursor-pointer items-center justify-center border-b border-white/15 font-mono text-sm font-black transition-colors hover:bg-f1-red"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => zoomBy(-0.35)}
          aria-label="Zoom out"
          disabled={transform.scale <= MIN_SCALE}
          className="flex h-7 w-7 cursor-pointer items-center justify-center font-mono text-sm font-black transition-colors hover:bg-f1-red disabled:cursor-default disabled:opacity-40"
        >
          −
        </button>
      </div>
    </div>
  );
}
