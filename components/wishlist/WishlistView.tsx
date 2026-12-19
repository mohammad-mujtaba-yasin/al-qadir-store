// Safe to restyle: classes and markup. The saved list on /wishlist. Ids come from this browser (and the
// account when signed in); names and prices come from POST /api/cart/quote, so hidden products drop out.

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import BottleMark from "@/components/BottleMark";
import { cart } from "@/lib/cart-store";
import { formatINR } from "@/lib/catalog";
import { productHref } from "@/lib/links";
import { productPhoto } from "@/lib/product-photos";
import type { CartLine, CartQuote } from "@/lib/types";
import { useWishlist, wishlist } from "@/lib/wishlist-store";

export default function WishlistView() {
  const ids = useWishlist();
  const [lines, setLines] = useState<CartLine[] | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    void wishlist.syncAccount();
  }, []);

  useEffect(() => {
    if (ids.length === 0) return setLines([]);
    const controller = new AbortController();
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: ids.map((id) => ({ id, qty: 1 })) }),
      signal: controller.signal,
    })
      .then((res) => res.json() as Promise<{ ok: boolean; quote?: CartQuote }>)
      .then((body) => {
        if (!body.quote) return setLines([]);
        wishlist.remove(body.quote.removed);
        setLines(body.quote.lines);
      })
      .catch(() => !controller.signal.aborted && setLines([]));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (lines === null) return <p className="mt-10 text-cream/60">Loading your wishlist</p>;
  if (lines.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-gold/20 bg-card/25 p-5 md:p-8">
        <p className="text-cream/70">Nothing saved yet. Tap the heart on any fragrance to keep it here.</p>
        <Link href="/shop" className="mt-6 inline-block rounded-full bg-cream px-8 py-4 font-medium text-ink hover:bg-bone">
          Shop the collection
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-10 lg:grid-cols-4">
      {lines.map((line) => (
        <li key={line.id} className="flex min-w-0 flex-col">
          <Link href={productHref(line.slug)} className="relative block aspect-[4/5] overflow-hidden rounded-2xl border border-gold/15 bg-card/20">
            {productPhoto(line.slug, line.image_url) ? (
              <Image src={productPhoto(line.slug, line.image_url) ?? ""} alt={line.name} fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
            ) : (
              <BottleMark shape={line.shape} className="mx-auto h-full w-1/2 text-gold/70" />
            )}
          </Link>
          <p className="mt-4 text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">{line.size_label}</p>
          <Link href={productHref(line.slug)} className="break-words font-serif text-xl font-semibold leading-7 text-cream hover:text-goldlight">
            {line.name}
          </Link>
          <p className="mt-2 text-cream">{formatINR(line.price)}</p>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[13px] uppercase tracking-[0.14em]">
            <button type="button" onClick={() => (cart.add(line.id), cart.open())} className="text-gold hover:text-goldlight">
              Add to cart
            </button>
            <button type="button" onClick={() => void wishlist.toggle(line.id)} className="text-cream/50 hover:text-cream">
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
