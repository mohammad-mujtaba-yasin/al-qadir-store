// Safe to restyle. Swipeable photo strip with CSS scroll-snap (no JavaScript). The first photo loads with
// priority (it is the page's main image); the line artwork shows when there are no photos yet.

import ProductImage from "@/components/ProductImage";
import { shapeFor } from "@/lib/catalog";
import { productPhoto } from "@/lib/product-photos";
import type { ProductDetail } from "@/lib/types";

type Props = { product: ProductDetail };

export default function ProductGallery({ product }: Props) {
  const shape = shapeFor(product.category);
  const images = product.images.length > 0 ? product.images : [productPhoto(product.slug, null)];

  return (
    <div className="min-w-0">
      <ul
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto"
        aria-label={`${product.name} photos`}
      >
        {images.map((src, index) => (
          <li
            key={src ?? "placeholder"}
            className="relative aspect-[4/5] w-full shrink-0 snap-center overflow-hidden rounded-2xl border border-gold/15 bg-card/20"
          >
            <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
            <ProductImage
              src={src}
              alt={index === 0 ? product.name : `${product.name}, photo ${index + 1}`}
              shape={shape}
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority={index === 0}
            />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <p className="mt-3 text-[13px] leading-5 text-cream/50">Swipe for {images.length} photos</p>
      )}
    </div>
  );
}
