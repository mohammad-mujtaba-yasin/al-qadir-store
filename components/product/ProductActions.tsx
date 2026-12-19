// Safe to restyle: classes and markup. Buy box on the product page: Add to cart, Buy now (-> /checkout),
// wishlist heart and the pincode delivery estimate. The cart keeps only the product id; prices come from the server.
// Ordering happens only through checkout. WhatsApp is support only (floating button / footer), never orders.

"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { cart } from "@/lib/cart-store";
import { deliveryEstimate, isPincode } from "@/lib/pincode";
import type { StockHint } from "@/lib/types";
import { useIsWished, wishlist } from "@/lib/wishlist-store";

type Props = { productId: string; stock: StockHint };

export default function ProductActions({ productId, stock }: Props) {
  const router = useRouter();
  const wished = useIsWished(productId);
  const [pincode, setPincode] = useState("");
  const [estimate, setEstimate] = useState<ReturnType<typeof deliveryEstimate> | "invalid">(null);
  const soldOut = stock.state === "out";

  const check = (event: FormEvent) => {
    event.preventDefault();
    setEstimate(isPincode(pincode) ? deliveryEstimate(pincode) : "invalid");
  };

  return (
    <div className="mt-10 space-y-6">
      <div className="flex gap-3">
        <button
          type="button"
          disabled={soldOut}
          onClick={() => (cart.add(productId), cart.open())}
          className="flex-1 rounded-full bg-cream px-8 py-4 font-medium text-ink transition-colors hover:bg-bone disabled:bg-card/40 disabled:text-cream/40"
        >
          {soldOut ? "Out of stock" : "Add to cart"}
        </button>
        <button
          type="button"
          aria-pressed={wished}
          aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
          onClick={() => void wishlist.toggle(productId)}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold hover:border-gold"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
          </svg>
        </button>
      </div>
      {!soldOut && (
        <button
          type="button"
          onClick={() => (cart.add(productId), router.push("/checkout"))}
          className="block w-full rounded-full border border-gold/40 px-8 py-4 text-center text-cream transition-colors hover:border-gold"
        >
          Buy now
        </button>
      )}

      <form onSubmit={check} className="rounded-2xl border border-gold/10 bg-card/25 p-5">
        <label htmlFor="pincode" className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">
          Check delivery
        </label>
        <div className="mt-3 flex gap-2">
          <input
            id="pincode"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(event) => setPincode(event.target.value.replace(/\D/g, ""))}
            placeholder="6-digit pincode"
            className="min-w-0 flex-1 rounded-full border border-gold/20 bg-ink px-4 py-3 text-base text-cream placeholder:text-cream/30 focus:border-gold focus:outline-none"
          />
          <button type="submit" className="rounded-full border border-gold/40 px-5 text-[13px] uppercase tracking-[0.14em] text-gold hover:border-gold">
            Check
          </button>
        </div>
        <div aria-live="polite" className="mt-3 text-[13px] leading-5">
          {estimate === "invalid" && <p className="text-goldlight">Enter a 6 digit pincode.</p>}
          {estimate && estimate !== "invalid" && (
            <>
              <p className="text-cream">{estimate.ships}</p>
              <p className="text-cream/60">{estimate.delivery}</p>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
