// Safe to restyle: classes and markup. The only "3D" on the site: a 360-frame image sequence, no Three.js.
// Placeholder until the frames are shot: with no frames (or on low-end devices) it shows the static mark.
// Never import this directly in a page; use Bottle3DLazy (dynamic, ssr:false) so it loads only in view.

"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import BottleMark from "@/components/BottleMark";
import { useLowEnd } from "@/lib/useLowEnd";

type Props = { frames?: string[]; alt: string; className?: string };

const PIXELS_PER_FRAME = 6;

/** Drag sideways to turn the bottle. Frames are WebP under 200KB each; only the current one is rendered. */
export default function Bottle3D({ frames = [], alt, className }: Props) {
  const lowEnd = useLowEnd();
  const [index, setIndex] = useState(0);
  const start = useRef<{ x: number; index: number } | null>(null);

  if (lowEnd || frames.length === 0) {
    return (
      <div className={`flex items-center justify-center text-bone ${className ?? ""}`} role="img" aria-label={alt}>
        <BottleMark className="h-3/4 w-auto" />
      </div>
    );
  }

  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, index };
  };
  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const step = Math.round((event.clientX - start.current.x) / PIXELS_PER_FRAME);
    setIndex((((start.current.index + step) % frames.length) + frames.length) % frames.length);
  };
  const onUp = () => (start.current = null);

  return (
    <div
      className={`relative cursor-grab touch-pan-y select-none active:cursor-grabbing ${className ?? ""}`}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <Image src={frames[index]} alt={alt} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-contain" draggable={false} />
    </div>
  );
}
