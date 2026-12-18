import Link from "next/link";

// Safe to restyle. Temporary frame for routes that are linked from the header/footer but not built yet
// (/gifting, /track, /about). Each page that uses it will be replaced on its own day.

type Props = { eyebrow: string; title: string; body: string };

export default function ComingSoon({ eyebrow, title, body }: Props) {
  return (
    <main className="relative overflow-hidden">
      <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
      <section className="relative mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">{eyebrow}</p>
        <h1 className="mt-4 max-w-xl font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
          {title}
        </h1>
        <p className="mt-3 max-w-md text-cream/70">{body}</p>
        <Link
          href="/shop"
          className="mt-10 inline-block rounded-full bg-gold px-8 py-4 font-medium text-ink transition-colors hover:bg-goldlight"
        >
          Shop the collection
        </Link>
      </section>
    </main>
  );
}
