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
        className={`absolute inset-0 bg-smoke/80 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        data-lenis-prevent
        className={`glass-drawer absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-bone/20 shadow-[-30px_0_60px_-20px_rgb(17_18_13/1)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"}`}
      >
        <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-bone/15 px-5">
          <h2 className="font-display text-2xl font-medium text-floral">Your cart</h2>
          <button ref={closeRef} type="button" onClick={cart.close} aria-label="Close cart" className="btn-icon">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5" aria-busy={loading}>
          {empty ? (
            <div className="py-16 text-center">
              <p className="ornament eyebrow mx-auto max-w-[220px]"><span>AL QADIR</span></p>
              <p className="h2 mt-6">Your cart is empty</p>
              <Link href="/shop" onClick={cart.close} className="btn-primary mt-8">
                Shop the collection
              </Link>
            </div>
          ) : (
            <>
              <div className="pt-5">{quote && <FreeShippingBar quote={quote} fees={fees} />}</div>
              {error && <p role="alert" className="mt-4 text-[13px] text-floral">{error}</p>}
              {!quote && !error && <p className="py-10 text-bone/70">Loading prices</p>}
              <ul className={`divide-y divide-bone/10 ${loading ? "opacity-60" : ""}`}>
                {quote?.lines.map((line) => <CartLineRow key={line.id} line={line} />)}
              </ul>
            </>
          )}
        </div>

        {!empty && quote && quote.lines.length > 0 && (
          <div className="space-y-4 border-t border-bone/15 bg-floral/[0.03] px-5 py-5">
            <CartSummary quote={quote} fees={fees} code={code} />
            <Link
              href="/checkout"
              onClick={cart.close}
              className="btn-primary w-full"
            >
              Checkout
            </Link>
            <p className="text-center text-[13px] leading-5 text-bone/70">Choose how to pay at checkout.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
