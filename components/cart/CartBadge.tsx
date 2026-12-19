// Safe to restyle: icon, badge, classes. Logic: shows the cart count from lib/cart-store and opens the drawer.
// A tiny client island inside the server-rendered header.

"use client";

import { cart, useCartCount } from "@/lib/cart-store";

export default function CartBadge() {
  const count = useCartCount();
  return (
    <button
      type="button"
      onClick={cart.open}
      aria-label={count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
      className="relative p-2.5 text-cream/80 transition-colors hover:text-gold"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-semibold leading-none text-ink">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
