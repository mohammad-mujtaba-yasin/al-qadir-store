import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import TrackForm from "@/components/orders/TrackForm";

export const metadata: Metadata = { title: "Track your order" };

/** Static shell; the lookup runs through POST /api/orders/track (order number + phone or email). */
export default function TrackPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Orders</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Track your order</h1>
      <p className="mt-3 max-w-md text-cream/70">
        Enter your order number and the phone or email you used. Signed in?{" "}
        <Link href="/account/orders" className="text-gold hover:text-goldlight">
          See all your orders
        </Link>
        .
      </p>
      <Suspense fallback={null}>
        <TrackForm />
      </Suspense>
    </main>
  );
}
