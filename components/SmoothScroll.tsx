"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { useLowEnd } from "@/lib/useLowEnd";

/** Lenis with its defaults (syncTouch off, so phones keep native touch scroll). Off on low-end devices. */
export default function SmoothScroll() {
  const lowEnd = useLowEnd();

  useEffect(() => {
    if (lowEnd) return;
    const lenis = new Lenis({ autoRaf: true });
    return () => lenis.destroy();
  }, [lowEnd]);

  return null;
}
