// Safe to restyle: classes and markup. Thank-you screen after checkout. Shows only the order number from the
// URL; the order itself is read from the server on /track or /account/orders.

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function OrderPlaced() {
  const order = useSearchParams().get("order") ?? "";
  const valid = /^AQ-\d{6}-[A-Z0-9]{6}$/.test(order);
  return (
    <div className="text-center">
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Thank you</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Order placed</h1>
      {valid && (
        <p className="mt-6 text-cream/80">
          Your order number is <span className="font-semibold text-gold">{order}</span>. Keep it to track your parcel.
        </p>
      )}
      <p className="mt-3 text-cream/70">It ships within 48 hours. Follow it any time on the track page or in your account.</p>
      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={valid ? `/track?order=${encodeURIComponent(order)}` : "/track"}
          className="rounded-full bg-gold px-8 py-4 font-medium text-ink hover:bg-goldlight"
        >
          Track this order
        </Link>
        <Link href="/account/orders" className="rounded-full border border-gold/40 px-8 py-4 text-cream hover:border-gold">
          Your orders
        </Link>
      </div>
    </div>
  );
}
