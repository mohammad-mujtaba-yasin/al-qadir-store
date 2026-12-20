// Safe to restyle: classes and markup. Price, size and badge arrive ready in props (lib/shop.ts); never compute them here.
// Layered glass card without backdrop blur (long grids stay smooth on phones): the photo rises above the card's
// top edge, a glass chip overlaps the photo, and price + Add sit on a raised strip. Tilt is desktop only (ScrollFx).

import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import ProductImage from "@/components/ProductImage";
import { formatINR, shapeFor } from "@/lib/catalog";
import { productHref } from "@/lib/links";
import { productPhoto } from "@/lib/product-photos";
import type { Product } from "@/lib/types";

type Props = { product: Product; sizes?: string; priority?: boolean };

export default function ProductCard({ product, sizes = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw", priority = false }: Props) {
  const { category } = product;
  const showMrp = product.mrp !== undefined && product.mrp > product.price;
  const href = productHref(product.slug);

  return (
    <article data-tilt className="card-glass lift group mt-6 flex h-full flex-col px-2 pb-2 sm:px-2.5 sm:pb-2.5">
      <div className="relative z-10 -mt-6">
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden="true"
          className="fx-img relative block aspect-[4/5] overflow-hidden rounded-[18px] border border-bone/15 bg-olive/25 shadow-[0_22px_40px_-18px_rgb(17_18_13/1)]"
        >
          <ProductImage src={productPhoto(product.slug, product.image_url)} alt="" shape={shapeFor(category)} sizes={sizes} priority={priority} />
        </Link>
        <span className="glass-chip absolute -bottom-3 left-2.5">{category.size_label}</span>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-6 sm:px-2.5">
        {category.badge && (
          <p className="text-[10px] font-medium uppercase leading-4 tracking-[0.16em] text-bone sm:text-[11px] sm:tracking-[0.2em]">{category.badge}</p>
        )}
        <h3 className="mt-1.5 break-words font-display text-[19px] font-medium leading-6 text-floral sm:text-[22px] sm:leading-7">
          <Link href={href} className="-my-2.5 inline-block min-w-11 py-2.5 hover:text-bone">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-bone/75">{product.notes ?? category.name}</p>
      </div>

      <div className="glass-strip mt-4 flex items-center justify-between gap-2 rounded-[16px] p-1.5 pl-3">
        <p className="flex min-w-0 flex-col leading-tight sm:flex-row sm:items-baseline sm:gap-2">
          <span className="font-medium text-floral">{formatINR(product.price)}</span>
          {showMrp && <s className="text-[12px] text-bone/60">{formatINR(product.mrp ?? 0)}</s>}
        </p>
        <AddToCartButton productId={product.id} name={product.name} />
      </div>
    </article>
  );
}
