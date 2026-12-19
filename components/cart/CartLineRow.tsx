// Safe to restyle: classes and markup. One priced line (server price, never computed here) with qty -/+.

"use client";

import Image from "next/image";
import Link from "next/link";
import BottleMark from "@/components/BottleMark";
import { MAX_QTY } from "@/lib/cart";
import { cart } from "@/lib/cart-store";
import { formatINR } from "@/lib/catalog";
import { productHref } from "@/lib/links";
import { productPhoto } from "@/lib/product-photos";
import type { CartLine } from "@/lib/types";

const step = "flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 text-cream hover:border-gold disabled:opacity-40";

export default function CartLineRow({ line }: { line: CartLine }) {
  const photo = productPhoto(line.slug, line.image_url);
  return (
    <li className="flex gap-4 py-5">
      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border border-gold/15 bg-card/20">
        {photo ? (
          <Image src={photo} alt="" fill sizes="80px" className="object-cover" />
        ) : (
          <BottleMark shape={line.shape} className="h-full w-full p-4 text-gold/60" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">
          {[line.size_label, line.badge].filter(Boolean).join(" | ")}
        </p>
        <Link href={productHref(line.slug)} onClick={cart.close} className="block break-words font-serif text-lg font-semibold leading-6 text-cream hover:text-goldlight">
          {line.name}
        </Link>
        <p className="mt-1 text-[13px] leading-5 text-cream/60">
          {formatINR(line.price)} each{line.stock.state === "low" && ` | ${line.stock.label}`}
        </p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3" role="group" aria-label={`Quantity of ${line.name}`}>
            <button type="button" className={step} onClick={() => cart.setQty(line.id, line.qty - 1)} aria-label="One less">
              -
            </button>
            <span className="w-6 text-center text-cream" aria-live="polite">{line.qty}</span>
            <button
              type="button"
              className={step}
              disabled={line.qty >= MAX_QTY}
              onClick={() => cart.setQty(line.id, line.qty + 1)}
              aria-label="One more"
            >
              +
            </button>
          </div>
          <p className="font-medium text-cream">{formatINR(line.lineTotal)}</p>
        </div>
        <button type="button" onClick={() => cart.remove(line.id)} className="mt-1 inline-block py-3 text-[13px] uppercase tracking-[0.14em] text-cream/50 hover:text-cream">
          Remove
        </button>
      </div>
    </li>
  );
}
