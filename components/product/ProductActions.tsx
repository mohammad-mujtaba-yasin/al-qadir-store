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
    <div className="mt-10 space-y-4">
      <div className="flex gap-3">
        <button
          type="button"
          disabled={soldOut}
          onClick={() => (cart.add(productId), cart.open())}
          className="btn-primary flex-1 disabled:bg-olive/40 disabled:text-floral/50"
        >
          {soldOut ? "Out of stock" : "Add to cart"}
        </button>
        <button
          type="button"
          aria-pressed={wished}
          aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
          onClick={() => void wishlist.toggle(productId)}
          className="glass flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-floral transition-colors hover:border-bone/50"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill={wished ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
          </svg>
        </button>
      </div>
      {!soldOut && (
        <button
          type="button"
          onClick={() => (cart.add(productId), router.push("/checkout"))}
          className="btn-outline w-full"
        >
          Buy now
        </button>
      )}

      <form onSubmit={check} className="card-glass mt-2 p-5">
        <label htmlFor="pincode" className="eyebrow">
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
            className="min-w-0 flex-1 rounded-full border border-bone/20 bg-floral/[0.06] px-4 py-3 text-base text-floral placeholder:text-bone/50 focus:border-bone/60 focus:outline-none"
          />
          <button type="submit" className="min-h-11 rounded-full border border-bone/40 px-5 text-[12px] font-medium uppercase tracking-[0.18em] text-floral hover:border-bone">
            Check
          </button>
        </div>
        <div aria-live="polite" className="mt-3 text-[13px] leading-5">
          {estimate === "invalid" && <p className="text-floral">Enter a 6 digit pincode.</p>}
          {estimate && estimate !== "invalid" && (
            <>
              <p className="text-floral">{estimate.ships}</p>
              <p className="text-floral/60">{estimate.delivery}</p>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
