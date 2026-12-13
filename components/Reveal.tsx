"use client";

import { LazyMotion, domAnimation, m } from "framer-motion";
import type { ReactNode } from "react";
import { useLowEnd } from "@/lib/useLowEnd";

type Props = { children: ReactNode; className?: string; delay?: number };

/** One fade + lift per section, once, transform and opacity only. Static on low-end devices. */
export default function Reveal({ children, className, delay = 0 }: Props) {
  const lowEnd = useLowEnd();
  if (lowEnd) return <div className={className}>{children}</div>;

  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        className={className}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
