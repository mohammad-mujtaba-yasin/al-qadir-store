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
      <p className="eyebrow">Thank you</p>
      <h1 className="mt-4 h1">Order placed</h1>
      {valid && (
        <p className="mt-6 text-floral/80">
          Your order number is <span className="font-semibold text-bone">{order}</span>. Keep it to track your parcel.
        </p>
      )}
      <p className="mt-3 text-floral/70">It ships within 48 hours. Follow it any time on the track page or in your account.</p>
      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={valid ? `/track?order=${encodeURIComponent(order)}` : "/track"}
          className="btn-primary"
        >
          Track this order
        </Link>
        <Link href="/account/orders" className="rounded-full border border-bone/40 px-8 py-4 text-floral hover:border-bone">
          Your orders
        </Link>
      </div>
    </div>
  );
}
