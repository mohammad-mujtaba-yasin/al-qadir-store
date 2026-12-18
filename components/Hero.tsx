import BottleMark from "@/components/BottleMark";
import { shapeFor } from "@/lib/catalog";
import type { Product } from "@/lib/types";

type Props = { featured?: Product };

const facts = ["12ML Attar", "50G Bakhoor", "COD + Prepaid"];
const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";

/** Above the fold: static, no animation, so the H1 paints first on 4G phones. */
export default function Hero({ featured }: Props) {
  return (
    <section className="relative overflow-hidden border-b border-gold/20">
      <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:gap-[60px] md:px-8 md:py-24">
        <div>
          <p className={`${small} text-gold`}>Pure 12ml Attar</p>
          <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
            Wear Royalty
          </h1>
          <p className="mt-5 max-w-md text-cream/70">
            Alcohol-free attar and bakhoor, blended in small batches. Every piece under ₹1000, shipped in 24-48
            hours.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#shop"
              className="rounded-full bg-gold px-8 py-4 font-medium text-ink transition-colors hover:bg-goldlight"
            >
              Shop Attar
            </a>
            <a
              href="#bestsellers"
              className="rounded-full border border-gold/40 px-8 py-4 font-medium text-cream transition-colors hover:border-gold"
            >
              Bestsellers
            </a>
          </div>
          <ul className={`${small} mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-gold/20 pt-6 text-cream/60`}>
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>

        <figure className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl border border-gold/10 bg-card md:aspect-square">
          <BottleMark
            shape={featured ? shapeFor(featured.category) : "bottle"}
            className="mb-16 h-1/2 w-auto text-gold"
          />
          <figcaption className="absolute inset-x-0 bottom-0 border-t border-gold/20 p-5 md:p-8">
            <p className={`${small} text-gold`}>Signature</p>
            <p className="mt-1 font-serif text-2xl font-semibold leading-8 text-cream">
              {featured?.name ?? "AL QADIR"}
            </p>
            <p className={`${small} mt-1 text-cream/60`}>
              {featured ? [featured.category.size_label, featured.category.badge].filter(Boolean).join(" | ") : ""}
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
