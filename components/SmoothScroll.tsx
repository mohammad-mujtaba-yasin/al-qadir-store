// Logic only, nothing to restyle. Lenis with its defaults (no smoothTouch; syncTouch is moot, touch keeps native scroll).

"use client";

import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { useLowEnd } from "@/lib/useLowEnd";

/**
 * Off on low-end / reduced-motion devices (useLowEnd) and on touch screens, where phones keep native
 * scroll. Lenis is downloaded only on devices that use it, so phones never pay for it.
 */
export default function SmoothScroll() {
  const lowEnd = useLowEnd();

  useEffect(() => {
    // Read by globals.css: glass chrome falls back to solid black on low-end devices.
    if (lowEnd) document.documentElement.dataset.lowEnd = "";
    if (lowEnd || window.matchMedia("(pointer: coarse)").matches) return;
    let destroy: (() => void) | undefined;
    let cancelled = false;
    void import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      const lenis = new Lenis({ autoRaf: true });
      destroy = () => lenis.destroy();
    });
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [lowEnd]);

  return null;
}
