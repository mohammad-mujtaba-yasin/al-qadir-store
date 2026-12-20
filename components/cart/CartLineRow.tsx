// Safe to restyle: classes and markup. One priced line (server price, never computed here) with qty -/+.

"use client";

import Image from "next/image";
import Link from "next/link";
import BottleMark from "@/components/BottleMark";
import { MAX_QTY } from "@/lib/cart";
import { cart, getCart, useCartItems } from "@/lib/cart-store";
import { formatINR } from "@/lib/catalog";
import { productHref } from "@/lib/links";
import { productPhoto } from "@/lib/product-photos";
import type { CartLine } from "@/lib/types";

const step = "flex h-11 w-11 items-center justify-center rounded-full border border-bone/25 bg-floral/[0.06] text-floral hover:border-bone/60 disabled:opacity-40";

/** The quantity in the cart store right now (not the last server quote), so fast clicks never get lost. */
const storeQty = (id: string, fallback: number) => getCart().find((item) => item.id === id)?.qty ?? fallback;

export default function CartLineRow({ line }: { line: CartLine }) {
  const photo = productPhoto(line.slug, line.image_url);
  // Shown at once from the store; price and line total follow when the server quote arrives.
  const qty = useCartItems().find((item) => item.id === line.id)?.qty ?? line.qty;
  return (
    <li className="flex gap-4 py-5">
      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-[16px] border border-bone/20 bg-olive/25">
        {photo ? (
          <Image src={photo} alt="" fill sizes="80px" className="object-cover" />
        ) : (
          <BottleMark shape={line.shape} className="h-full w-full p-4 text-bone/60" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="eyebrow">
          {[line.size_label, line.badge].filter(Boolean).join(" | ")}
        </p>
        <Link href={productHref(line.slug)} onClick={cart.close} className="block break-words font-display text-xl font-medium leading-7 text-floral hover:text-bone">
          {line.name}
        </Link>
        <p className="mt-1 text-[13px] leading-5 text-bone/75">
          {formatINR(line.price)} each{line.stock.state === "low" && ` | ${line.stock.label}`}
        </p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3" role="group" aria-label={`Quantity of ${line.name}`}>
            <button type="button" className={step} onClick={() => cart.setQty(line.id, storeQty(line.id, line.qty) - 1)} aria-label="One less">
              -
            </button>
            <span className="w-6 text-center text-floral" aria-live="polite">{qty}</span>
            <button
              type="button"
              className={step}
              disabled={qty >= MAX_QTY}
              onClick={() => cart.add(line.id, 1)}
              aria-label="One more"
            >
              +
            </button>
          </div>
          <p className="font-medium text-floral">{formatINR(line.lineTotal)}</p>
        </div>
        <button type="button" onClick={() => cart.remove(line.id)} className="mt-1 inline-block py-3 text-[13px] uppercase tracking-[0.14em] text-floral/50 hover:text-floral">
          Remove
        </button>
      </div>
    </li>
  );
}
