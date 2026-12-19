// Safe to restyle: classes and markup. Logic: reads ?q= and ?family= in the browser and filters the
// products the server already sent, so /shop and /shop/[slug] stay static. Wrap in <Suspense>.

"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import ProductGrid from "@/components/shop/ProductGrid";
import SearchBox from "@/components/shop/SearchBox";
import { matchesProduct } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Props = { products: Product[]; notes: string[] };

const chip = "block rounded-full border px-4 py-2 text-[13px] uppercase leading-5 tracking-[0.14em] transition-colors";
const on = "border-gold bg-cream text-ink";
const off = "border-gold/30 text-cream/80 hover:border-gold";

export default function ProductFilter({ products, notes }: Props) {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = params.get("q")?.trim() ?? "";
  const family = params.get("family")?.toLowerCase() ?? "";
  const active = notes.find((note) => note.toLowerCase() === family) ?? null;
  const shown = products.filter((product) => matchesProduct(product, query, active ? family : ""));

  /** Same page, one param changed, everything else kept. Jumps to #notes, the filter's section. */
  const hrefWith = useCallback(
    (key: "q" | "family", value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      const search = next.toString();
      return `${pathname}${search ? `?${search}` : ""}#notes`;
    },
    [params, pathname],
  );
  const onSearch = useCallback((text: string) => router.replace(hrefWith("q", text), { scroll: false }), [router, hrefWith]);

  return (
    <div>
      <SearchBox value={query} onSearch={onSearch} />
      {notes.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-3" aria-label="Filter by scent family">
          <li>
            <Link href={hrefWith("family", "")} scroll={false} className={`${chip} ${active ? off : on}`}>
              All
            </Link>
          </li>
          {notes.map((note) => (
            <li key={note}>
              <Link
                href={hrefWith("family", note.toLowerCase())}
                scroll={false}
                className={`${chip} ${active === note ? on : off}`}
                aria-current={active === note || undefined}
              >
                {note}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-[13px] leading-5 text-cream/50" aria-live="polite">
        {shown.length} {shown.length === 1 ? "fragrance" : "fragrances"}
        {query && ` for "${query}"`}
      </p>
      <div className="mt-6">
        <ProductGrid products={shown} priorityFirst empty="Nothing matches yet. Try another note or clear the search." />
      </div>
    </div>
  );
}
