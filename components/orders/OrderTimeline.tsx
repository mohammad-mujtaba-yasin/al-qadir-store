// Safe to restyle: classes and markup. Order progress (Placed -> Packed -> Shipped -> Out for delivery ->
// Delivered) from lib/orders.ts. Courier, AWB and the tracking link appear once shipping (Day10) fills them.

import type { OrderView } from "@/lib/types";

type Props = { order: OrderView };

export default function OrderTimeline({ order }: Props) {
  const { courier, awb, tracking_url } = order.shipping;
  return (
    <div>
      <ol className="grid gap-3 sm:grid-cols-5" aria-label="Order progress">
        {order.timeline.map((step) => (
          <li key={step.key} className="flex items-center gap-3 sm:flex-col sm:items-start" aria-current={step.current ? "step" : undefined}>
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[13px] ${
                step.done ? "border-bone bg-floral text-smoke" : "border-bone/30 text-floral/40"
              }`}
              aria-hidden="true"
            >
              {step.done && (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              )}
            </span>
            <span className={`text-[13px] uppercase leading-5 tracking-[0.14em] ${step.done ? "text-bone" : "text-floral/40"}`}>
              {step.label}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-5 break-words text-[13px] leading-5 text-floral/60">
        {courier || awb ? `${courier ?? "Courier"}${awb ? ` | AWB ${awb}` : ""}` : "Courier and tracking number appear here once your parcel ships."}
        {tracking_url && (
          <>
            {" "}
            <a href={tracking_url} target="_blank" rel="noopener noreferrer" className="text-bone underline hover:text-floral">
              Track parcel
            </a>
          </>
        )}
      </p>
    </div>
  );
}
