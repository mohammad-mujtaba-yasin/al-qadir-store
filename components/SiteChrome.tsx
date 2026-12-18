"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

// Wraps the global header, footer and WhatsApp buttons in app/layout.tsx. Logic only, nothing to restyle.
// /preview renders its own frame, so the global chrome is left out there (server HTML included).

const BARE_PATHS = ["/preview"];

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";

  // The header survives navigation: drop keyboard focus so the CSS mega-menu does not stay open.
  useEffect(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.closest("header")) active.blur();
  }, [pathname]);

  if (BARE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return null;
  return <>{children}</>;
}
