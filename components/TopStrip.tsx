// Safe to restyle: classes and markup. Data: shipping fees from the settings table (lib/site.ts).
// Only real, existing facts: the free-shipping threshold and the payment line the footer already states.
// Slow marquee (app/fx.css): the track holds the same items twice so the loop is seamless; it pauses on
// hover and stops for reduced motion. Fixed height, so nothing shifts.

import { formatINR } from "@/lib/catalog";
import type { SiteFees } from "@/lib/links";

type Props = { fees: SiteFees };

const REPEAT = 4;

export default function TopStrip({ fees }: Props) {
  const items = [
    fees.freeShippingThreshold > 0 ? `Free shipping over ${formatINR(fees.freeShippingThreshold)}` : null,
    "Prepaid and cash on delivery across India",
  ].filter((item): item is string => Boolean(item));

  const run = (hidden: boolean) => (
    <span className="flex shrink-0" aria-hidden={hidden || undefined}>
      {Array.from({ length: REPEAT }, (_, round) =>
        items.map((item) => (
          <span key={`${round}-${item}`} className="flex items-center gap-8 pr-8">
            {item}
            <span className="h-1 w-1 rounded-full bg-floral/50" aria-hidden="true" />
          </span>
        )),
      )}
    </span>
  );

  return (
    <div className="marquee h-9 overflow-hidden bg-olive">
      <p className="sr-only">{items.join(". ")}</p>
      <div className="marquee-track h-full items-center text-[11px] font-medium uppercase leading-4 tracking-[0.22em] text-floral" aria-hidden="true">
        {run(false)}
        {run(true)}
      </div>
    </div>
  );
}
