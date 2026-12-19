// Logic only, nothing to restyle (the look lives in app/fx.css). Mounted once in app/layout.tsx.
// Reveal + header state run everywhere. Parallax, ghost-word drift and tilt run only on a mouse device
// with motion allowed and not low-end, so phones get depth without the extra work.

"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { observeReveals } from "@/components/fx/reveal";
import { bindScroll } from "@/components/fx/scroll";
import { bindTilt } from "@/components/fx/tilt";
import { useLowEnd } from "@/lib/useLowEnd";

const richDevice = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function ScrollFx() {
  const pathname = usePathname();
  const lowEnd = useLowEnd();

  // Re-scan on every route: client navigation swaps the page content.
  useEffect(() => observeReveals(), [pathname]);
  useEffect(() => bindScroll(!lowEnd && richDevice()), [pathname, lowEnd]);
  useEffect(() => (!lowEnd && richDevice() ? bindTilt() : undefined), [lowEnd]);

  return null;
}
