// Safe to restyle. A tiny client island so product cards stay server-rendered.
// Same cart action as the product page: the cart stores only the id, prices come from the server quote.

"use client";

import { cart } from "@/lib/cart-store";

type Props = { productId: string; name: string };

export default function AddToCartButton({ productId, name }: Props) {
  return (
    <button
      type="button"
      onClick={() => (cart.add(productId), cart.open())}
      aria-label={`Add ${name} to cart`}
      className="btn-primary min-h-11 shrink-0 px-4 text-[11px] tracking-[0.18em] sm:px-5"
    >
      Add
    </button>
  );
}
