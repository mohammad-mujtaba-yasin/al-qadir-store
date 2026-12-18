import Link from "next/link";
import Stars from "@/components/product/Stars";
import { formatINR } from "@/lib/catalog";
import { categoryHref, familyHref, whatsappUrl, type Contact } from "@/lib/links";
import type { ProductDetail } from "@/lib/types";

// Safe to restyle: classes and markup. Data arrives mapped (lib/products.ts) and contact from settings.
// Ordering is by WhatsApp until the cart exists; never compute prices here.

type Props = { product: ProductDetail; contact: Contact };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const stockTone = { in: "text-cream/70", low: "text-goldlight", out: "text-cream/40" } as const;

export default function ProductInfo({ product, contact }: Props) {
  const { category } = product;
  const facts = [category.size_label, category.badge].filter(Boolean).join(" | ");
  const off = product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;
  const ask = `Hi, I would like to order ${product.name}${category.size_label ? ` (${category.size_label})` : ""}.`;

  return (
    <div className="min-w-0">
      <p className={`${small} text-gold`}>
        <Link href={categoryHref(category.slug)} className="hover:text-goldlight">
          {category.name}
        </Link>
        {facts && <span className="text-gold/80"> | {facts}</span>}
      </p>
      <h1 className="mt-4 break-words font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
        {product.name}
      </h1>
      {product.rating_count > 0 && (
        <a href="#reviews" className="mt-3 flex items-center gap-2 text-[13px] leading-5 text-cream/70 hover:text-gold">
          <Stars rating={product.rating_avg} />
          {product.rating_avg.toFixed(1)} | {product.rating_count} {product.rating_count === 1 ? "review" : "reviews"}
        </a>
      )}

      <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-serif text-[28px] font-semibold leading-9 text-cream">{formatINR(product.price)}</span>
        {off > 0 && (
          <>
            <s className="text-cream/40">{formatINR(product.mrp)}</s>
            <span className={`${small} text-gold`}>{off}% off</span>
          </>
        )}
      </p>
      <p className={`mt-2 text-[13px] leading-5 ${stockTone[product.stock.state]}`}>{product.stock.label}</p>

      {product.short_description && <p className="mt-6 text-cream/80">{product.short_description}</p>}

      {product.scent_notes.length > 0 && (
        <div className="mt-8">
          <p className={`${small} text-gold`}>Notes</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {product.scent_notes.map((note) => (
              <li key={note} className="rounded-full border border-gold/30 px-4 py-2 text-[13px] leading-5 text-cream/80">
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}
      {product.family && (
        <p className="mt-6 text-cream/70">
          Family:{" "}
          <Link href={familyHref(product.family)} className="text-gold hover:text-goldlight">
            {product.family}
          </Link>
        </p>
      )}

      {product.variants.length > 1 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Sizes">
          {product.variants.map((variant) => (
            <li key={variant.id} className="rounded-full border border-gold/20 px-4 py-2 text-[13px] text-cream/70">
              {variant.name} | {formatINR(variant.price)}
              {!variant.inStock && " | sold out"}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <a
          href={product.stock.state === "out" ? undefined : whatsappUrl({ ...contact, prefill: ask })}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={product.stock.state === "out" || undefined}
          className={`rounded-full px-8 py-4 text-center font-medium transition-colors ${
            product.stock.state === "out" ? "bg-card text-cream/40" : "bg-gold text-ink hover:bg-goldlight"
          }`}
        >
          {product.stock.state === "out" ? "Out of stock" : "Order on WhatsApp"}
        </a>
      </div>
      <p className="mt-3 text-[13px] leading-5 text-cream/50">Prepaid or cash on delivery. We reply within 48 hours.</p>

      {product.description && (
        <div className="mt-10 border-t border-gold/20 pt-8">
          <h2 className="font-serif text-xl font-semibold text-cream">About this fragrance</h2>
          <p className="mt-3 whitespace-pre-line text-cream/70">{product.description}</p>
        </div>
      )}
    </div>
  );
}
