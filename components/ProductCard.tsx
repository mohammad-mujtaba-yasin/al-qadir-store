// Safe to restyle: classes and markup. Price, size and badge arrive ready in props (lib/shop.ts); never compute them here.

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { formatINR, shapeFor } from "@/lib/catalog";
import { productHref } from "@/lib/links";
import { productPhoto } from "@/lib/product-photos";
import type { Product } from "@/lib/types";

type Props = { product: Product; sizes?: string; priority?: boolean };

export default function ProductCard({ product, sizes = "(min-width: 768px) 25vw, 50vw", priority = false }: Props) {
  const { category } = product;
  const showMrp = product.mrp !== undefined && product.mrp > product.price;

  return (
    <Link href={productHref(product.slug)} className="group block h-full">
      <article className="flex h-full flex-col">
        {/* Translucent olive frame, no backdrop blur; the photo zooms gently on mouse hover only. */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gold/15 bg-card/20 transition-colors group-hover:border-gold/40">
          <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
          <ProductImage
            src={productPhoto(product.slug, product.image_url)}
            alt={product.name}
            shape={shapeFor(category)}
            sizes={sizes}
            priority={priority}
          />
        </div>
        <p className="mt-4 flex flex-wrap gap-x-3 text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">
          <span>{category.size_label}</span>
          {category.badge && <span>{category.badge}</span>}
        </p>
        <h3 className="mt-1 break-words font-serif text-xl font-semibold leading-7 text-cream group-hover:text-goldlight">
          {product.name}
        </h3>
        <p className="mt-1 text-[13px] leading-5 text-cream/60">{product.notes ?? category.name}</p>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-2 font-medium text-cream">
          {formatINR(product.price)}
          {showMrp && <s className="text-[13px] font-normal text-cream/40">{formatINR(product.mrp ?? 0)}</s>}
        </p>
      </article>
    </Link>
  );
}
