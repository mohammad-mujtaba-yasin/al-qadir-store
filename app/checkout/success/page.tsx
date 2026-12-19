import type { Metadata } from "next";
import { Suspense } from "react";
import OrderPlaced from "@/components/checkout/OrderPlaced";

export const metadata: Metadata = { title: "Order placed", robots: { index: false, follow: false } };

/** Static shell; the order number comes from ?order= in the browser. */
export default function CheckoutSuccessPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16 md:px-8 md:py-24">
      <Suspense fallback={null}>
        <OrderPlaced />
      </Suspense>
    </main>
  );
}
