// Safe to restyle: classes and markup. The slide-in cart on every page (loaded on first open by CartHost).
// Lines and totals come from the server quote; Checkout goes to /checkout (the only way to order).
// WhatsApp is support only and never carries a cart, price or order. Slides with transform only.

"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import CartLineRow from "@/components/cart/CartLineRow";
import CartSummary, { FreeShippingBar } from "@/components/cart/CartSummary";
import { useCartQuote } from "@/components/cart/useCartQuote";
import { cart, useCartItems, useCoupon } from "@/lib/cart-store";
import type { SiteFees } from "@/lib/links";

type Props = { open: boolean; fees: SiteFees };

export default function CartDrawer({ open, fees }: Props) {
  const items = useCartItems();
  const code = useCoupon();
  const { quote, loading, error } = useCartQuote(items, code, open);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && cart.close();
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      opener?.focus(); // back to the cart button (or Add to cart)
    };
  }, [open]);

  const empty = items.length === 0;
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close cart"
        onClick={cart.close}
        className={`absolute inset-0 bg-ink/80 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        data-lenis-prevent
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-gold/20 bg-ink transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-gold/20 px-5 py-5">
          <h2 className="font-serif text-xl font-semibold text-cream">Your cart</h2>
          <button ref={closeRef} type="button" onClick={cart.close} aria-label="Close cart" className="-mr-2.5 p-2.5 text-cream/80 hover:text-gold">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5" aria-busy={loading}>
          {empty ? (
            <div className="py-16 text-center">
              <p className="font-serif text-2xl text-cream">Your cart is empty</p>
              <Link href="/shop" onClick={cart.close} className="mt-6 inline-block rounded-full bg-gold px-8 py-4 font-medium text-ink hover:bg-goldlight">
                Shop the collection
              </Link>
            </div>
          ) : (
            <>
              <div className="pt-5">{quote && <FreeShippingBar quote={quote} fees={fees} />}</div>
              {error && <p role="alert" className="mt-4 text-[13px] text-goldlight">{error}</p>}
              {!quote && !error && <p className="py-10 text-cream/60">Loading prices</p>}
              <ul className={`divide-y divide-gold/10 ${loading ? "opacity-60" : ""}`}>
                {quote?.lines.map((line) => <CartLineRow key={line.id} line={line} />)}
              </ul>
            </>
          )}
        </div>

        {!empty && quote && quote.lines.length > 0 && (
          <div className="space-y-4 border-t border-gold/20 px-5 py-5">
            <CartSummary quote={quote} fees={fees} code={code} />
            <Link
              href="/checkout"
              onClick={cart.close}
              className="block rounded-full bg-gold px-8 py-4 text-center font-medium text-ink hover:bg-goldlight"
            >
              Checkout
            </Link>
            <p className="text-center text-[13px] leading-5 text-cream/50">Choose how to pay at checkout.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
