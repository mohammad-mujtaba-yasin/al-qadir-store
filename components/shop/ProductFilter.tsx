// Safe to restyle: classes and markup. Logic: reads ?q= and ?family= in the browser and filters the
// products the server already sent, so /shop and /shop/[slug] stay static. Wrap in <Suspense>.

"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import ProductGrid from "@/components/shop/ProductGrid";
import SearchBox from "@/components/shop/SearchBox";
import { matchesProduct } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Props = { products: Product[]; notes: string[] };

const chip = "chip relative z-10";
// Once the sliding pill is measured it paints the active background; until then the chip paints its own.
const onStatic = "chip-on";
const onSliding = "border-transparent bg-transparent text-smoke hover:border-transparent hover:text-smoke";
const off = "";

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

  // Sliding pill: measure the active chip and move one Floral White pill behind it (transform + width).
  const rail = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const item = rail.current?.querySelector<HTMLElement>("[data-active]");
    setPill(item ? { x: item.offsetLeft, w: item.offsetWidth } : null);
    // Keep the active chip in view on phones (horizontal only, the page itself does not move).
    if (item && rail.current) rail.current.scrollLeft = Math.max(0, item.offsetLeft - 20);
  }, [active, notes]);
  const on = pill ? onSliding : onStatic;

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <SearchBox value={query} onSearch={onSearch} />
        <p className="eyebrow shrink-0 text-bone/80" aria-live="polite">
          {shown.length} {shown.length === 1 ? "fragrance" : "fragrances"}
          {query && ` for "${query}"`}
        </p>
      </div>
      {notes.length > 0 && (
        <ul ref={rail} className="no-scrollbar relative -mx-5 mt-4 flex flex-nowrap gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" aria-label="Filter by scent family">
          {pill && <li aria-hidden="true" className="chip-indicator" style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} />}
          <li className="shrink-0" data-active={active ? undefined : ""}>
            <Link href={hrefWith("family", "")} scroll={false} className={`${chip} ${active ? off : on}`}>
              All
            </Link>
          </li>
          {notes.map((note) => (
            <li key={note} className="shrink-0" data-active={active === note ? "" : undefined}>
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
      <div className="mt-6">
        <ProductGrid products={shown} priorityFirst empty="Nothing matches yet. Try another note or clear the search." />
      </div>
    </div>
  );
}
