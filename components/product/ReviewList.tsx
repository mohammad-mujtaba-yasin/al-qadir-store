// Safe to restyle. Approved reviews only (filtered in lib/products.ts). Show-only: writing reviews comes later.

import Stars from "@/components/product/Stars";
import type { Review } from "@/lib/types";

type Props = { reviews: Review[]; ratingAvg: number; ratingCount: number };

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function ReviewList({ reviews, ratingAvg, ratingCount }: Props) {
  return (
    <section aria-labelledby="reviews" className="border-t border-gold/20 pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="reviews" className="font-serif text-[28px] font-semibold leading-9 text-cream">
          Reviews
        </h2>
        {ratingCount > 0 && (
          <p className="flex items-center gap-2 text-cream/70">
            <Stars rating={ratingAvg} />
            {ratingAvg.toFixed(1)} out of 5 | {ratingCount} {ratingCount === 1 ? "review" : "reviews"}
          </p>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-gold/20 bg-card/25 p-5 text-cream/70 md:p-8">
          No reviews yet. Bought this fragrance? Tell us on WhatsApp.
        </p>
      ) : (
        <ul className="mt-6 grid gap-6 md:grid-cols-2">
          {reviews.map((review) => (
            <li key={review.id} className="min-w-0 rounded-2xl border border-gold/10 bg-card/25 p-5 md:p-8">
              <p className="flex items-center gap-2 text-[13px] leading-5 text-cream/60">
                <Stars rating={review.rating} className="h-3.5 w-3.5" />
                <span className="sr-only">{review.rating} out of 5.</span>
                {review.verified && <span className="uppercase tracking-[0.14em] text-gold">Verified buyer</span>}
              </p>
              {review.title && <h3 className="mt-3 break-words font-medium text-cream">{review.title}</h3>}
              {review.comment && <p className="mt-2 break-words text-cream/70">{review.comment}</p>}
              <p className="mt-4 text-[13px] leading-5 text-cream/40">{day.format(new Date(review.created_at))}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
