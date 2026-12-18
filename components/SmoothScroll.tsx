"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { useLowEnd } from "@/lib/useLowEnd";

/**
 * Lenis with its defaults. Off on low-end / reduced-motion devices (useLowEnd) and on touch screens,
 * where syncTouch is off anyway, so phones keep native scroll and no frame loop runs.
 */
export default function SmoothScroll() {
  const lowEnd = useLowEnd();

  useEffect(() => {
    if (lowEnd || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ autoRaf: true });
    return () => lenis.destroy();
  }, [lowEnd]);

  return null;
}
