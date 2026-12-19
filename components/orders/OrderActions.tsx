// Safe to restyle: classes and markup. Buy again (puts the same items back in the cart; prices are fetched
// fresh from the DB in the drawer) and Print invoice (prints the invoice section of this page).

"use client";

import { cart } from "@/lib/cart-store";
import type { OrderView } from "@/lib/types";

const button = "rounded-full border border-bone/40 px-6 py-3 text-[13px] uppercase tracking-[0.14em] text-bone hover:border-bone";

export default function OrderActions({ order }: { order: OrderView }) {
  const buyAgain = () => {
    order.items.forEach((item) => item.product_id && cart.add(item.product_id, item.qty));
    cart.open();
  };
  return (
    <div className="mt-6 flex flex-wrap gap-3 border-t border-bone/20 pt-6 print:hidden">
      <button type="button" onClick={buyAgain} className={button}>
        Buy again
      </button>
      <button type="button" onClick={() => window.print()} className={button}>
        Print invoice
      </button>
    </div>
  );
}
