// Safe to restyle: classes and markup. Data arrives mapped (lib/products.ts).
// The buy box (cart, wishlist, pincode) is the ProductActions client island; never compute prices here.

import Link from "next/link";
import ProductActions from "@/components/product/ProductActions";
import Stars from "@/components/product/Stars";
import { formatINR } from "@/lib/catalog";
import { SUPPORT_HOURS, categoryHref, familyHref } from "@/lib/links";
import type { ProductDetail } from "@/lib/types";

type Props = { product: ProductDetail };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const stockTone = { in: "text-floral/70", low: "text-floral", out: "text-floral/40" } as const;

export default function ProductInfo({ product }: Props) {
  const { category } = product;
  const facts = [category.size_label, category.badge].filter(Boolean).join(" | ");
  const off = product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;

  return (
    <div className="min-w-0">
      <p className={`${small} text-bone`}>
        <Link href={categoryHref(category.slug)} className="inline-flex min-h-11 items-center hover:text-floral">
          {category.name}
        </Link>
        {facts && <span className="text-bone/80"> | {facts}</span>}
      </p>
      <h1 className="h1 mt-5 break-words md:text-6xl md:leading-[1.05]">
        {product.name}
      </h1>
      {product.rating_count > 0 && (
        <a href="#reviews" className="mt-3 flex items-center gap-2 text-[13px] leading-5 text-floral/70 hover:text-bone">
          <Stars rating={product.rating_avg} />
          {product.rating_avg.toFixed(1)} | {product.rating_count} {product.rating_count === 1 ? "review" : "reviews"}
        </a>
      )}

      <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="h2">{formatINR(product.price)}</span>
        {off > 0 && (
          <>
            <s className="text-bone/60">{formatINR(product.mrp)}</s>
            <span className={`${small} text-bone`}>{off}% off</span>
          </>
        )}
      </p>
      <p className={`mt-2 text-[13px] leading-5 ${stockTone[product.stock.state]}`}>{product.stock.label}</p>

      {product.short_description && <p className="mt-6 text-floral/80">{product.short_description}</p>}

      {product.scent_notes.length > 0 && (
        <div className="mt-8">
          <p className={`${small} text-bone`}>Notes</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {product.scent_notes.map((note) => (
              <li key={note} className="badge-lux px-4 py-2 text-[12px]">
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}
      {product.family && (
        <p className="mt-6 text-floral/70">
          Family:{" "}
          <Link href={familyHref(product.family)} className="inline-flex min-h-11 items-center text-bone hover:text-floral">
            {product.family}
          </Link>
        </p>
      )}

      {product.variants.length > 1 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Sizes">
          {product.variants.map((variant) => (
            <li key={variant.id} className="rounded-full border border-bone/20 px-4 py-2 text-[13px] text-floral/70">
              {variant.name} | {formatINR(variant.price)}
              {!variant.inStock && " | sold out"}
            </li>
          ))}
        </ul>
      )}

      <ProductActions productId={product.id} stock={product.stock} />
      <p className="mt-4 text-[13px] leading-5 text-bone/70">
        Prepaid or cash on delivery. WhatsApp support: {SUPPORT_HOURS}
      </p>

      {product.description && (
        <div className="mt-10 border-t border-bone/15 pt-8">
          <h2 className="font-display text-2xl font-medium text-floral">About this fragrance</h2>
          <p className="mt-3 whitespace-pre-line text-bone/85">{product.description}</p>
        </div>
      )}
    </div>
  );
}
