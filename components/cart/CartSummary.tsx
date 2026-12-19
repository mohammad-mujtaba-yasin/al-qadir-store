// Safe to restyle: classes and markup. Free-shipping bar, coupon box and totals. Every number comes from the
// server quote (lib/cart-pricing.ts); the fees prop only labels the bar before the first quote arrives.

"use client";

import { useState, type KeyboardEvent } from "react";
import { cart } from "@/lib/cart-store";
import { formatINR } from "@/lib/catalog";
import type { SiteFees } from "@/lib/links";
import type { CartQuote } from "@/lib/types";

type Props = { quote: CartQuote; fees: SiteFees; code: string };

const row = "flex items-baseline justify-between gap-4";

export function FreeShippingBar({ quote, fees }: { quote: CartQuote; fees: SiteFees }) {
  const paid = quote.subtotal - quote.discount;
  const percent = fees.freeShippingThreshold > 0 ? Math.min(100, Math.round((paid / fees.freeShippingThreshold) * 100)) : 100;
  return (
    <div>
      <p className="flex justify-between gap-3 text-[13px] leading-5 text-cream/80">
        <span>
        {quote.freeShippingGap > 0
          ? `Add ${formatINR(quote.freeShippingGap)} more for free shipping`
          : "You have free shipping"}
        </span>
        {fees.freeShippingThreshold > 0 && <span className="shrink-0 text-gold">Free over {formatINR(fees.freeShippingThreshold)}</span>}
      </p>
      <div className="mt-3 h-1 overflow-hidden rounded-full bg-gold/15" aria-hidden="true">
        <div className="h-full origin-left rounded-full bg-gold transition-transform duration-500" style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
    </div>
  );
}

export default function CartSummary({ quote, fees, code }: Props) {
  const [text, setText] = useState(code);
  // Not a <form>: this box also sits inside the checkout form, and Apply must never place the order.
  const apply = () => cart.setCoupon(text);
  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    apply();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Coupon code</span>
          <input
            value={text}
            onKeyDown={onKey}
            onChange={(event) => setText(event.target.value.toUpperCase())}
            maxLength={20}
            placeholder="Coupon code"
            className="input-lux uppercase placeholder:normal-case"
          />
        </label>
        <button type="button" onClick={apply} className="min-h-11 rounded-full border border-gold/40 px-5 text-[13px] uppercase tracking-[0.14em] text-gold hover:border-gold">
          Apply
        </button>
      </div>
      {quote.coupon && (
        <p role="status" className={`text-[13px] leading-5 ${quote.coupon.ok ? "text-gold" : "text-goldlight"}`}>
          {quote.coupon.message}
          {code && (
            <button type="button" onClick={() => (setText(""), cart.setCoupon(""))} className="ml-2 underline">
              Remove
            </button>
          )}
        </p>
      )}

      <dl className="space-y-2 border-t border-gold/20 pt-4 text-cream/80">
        <div className={row}>
          <dt>Subtotal</dt>
          <dd>{formatINR(quote.subtotal)}</dd>
        </div>
        {quote.discount > 0 && (
          <div className={row}>
            <dt>Coupon</dt>
            <dd className="text-gold">-{formatINR(quote.discount)}</dd>
          </div>
        )}
        <div className={row}>
          <dt>Shipping</dt>
          <dd>{quote.shipping === 0 ? "Free" : formatINR(quote.shipping)}</dd>
        </div>
        {quote.codFee > 0 && (
          <div className={row}>
            <dt>Cash on delivery fee</dt>
            <dd>{formatINR(quote.codFee)}</dd>
          </div>
        )}
        <div className={`${row} border-t border-gold/20 pt-3 text-cream`}>
          <dt className="font-serif text-xl font-semibold">Total</dt>
          <dd className="font-serif text-xl font-semibold">{formatINR(quote.total)}</dd>
        </div>
      </dl>
      <p className="text-[13px] leading-5 text-cream/50">Cash on delivery adds {formatINR(fees.codFee)}. Prepaid has no extra fee.</p>
    </div>
  );
}
