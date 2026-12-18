"use client";

// Safe to restyle: classes and markup. Logic: reads ?family= in the browser, so /shop stays a static page.
// Products and notes come from getShop (lib/shop.ts); this only filters them.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ProductGrid from "@/components/shop/ProductGrid";
import { familyHref } from "@/lib/links";
import type { Product } from "@/lib/types";

type Props = { products: Product[]; notes: string[] };

const chip = "block rounded-full border px-4 py-2 text-[13px] uppercase leading-5 tracking-[0.14em] transition-colors";
const on = "border-gold bg-gold text-ink";
const off = "border-gold/30 text-cream/80 hover:border-gold";

export default function NotesFilter({ products, notes }: Props) {
  const family = useSearchParams().get("family")?.toLowerCase() ?? "";
  const active = notes.find((note) => note.toLowerCase() === family) ?? null;
  const shown = active ? products.filter((p) => p.family?.toLowerCase() === family) : products;

  return (
    <div>
      <ul className="flex flex-wrap gap-3" aria-label="Filter by scent family">
        <li>
          <Link href="/shop#notes" scroll={false} className={`${chip} ${active ? off : on}`} aria-current={!active || undefined}>
            All
          </Link>
        </li>
        {notes.map((note) => (
          <li key={note}>
            <Link
              href={familyHref(note)}
              scroll={false}
              className={`${chip} ${active === note ? on : off}`}
              aria-current={active === note || undefined}
            >
              {note}
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-10">
        <ProductGrid products={shown} empty="Nothing in this family yet." />
      </div>
    </div>
  );
}
