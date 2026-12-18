import Link from "next/link";

export const revalidate = 3600;

/** Placeholder until the Day5 homepage. Shows the site frame (header, footer, WhatsApp) only. */
export default function Home() {
  return (
    <main className="relative overflow-hidden">
      <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
      <section className="relative mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">12ML | ALCOHOL-FREE</p>
        <h1 className="mt-4 max-w-xl font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
          Wear Royalty
        </h1>
        <p className="mt-3 max-w-md text-cream/70">Pure attar and bakhoor. The full collection opens soon.</p>
        <Link
          href="/account"
          className="mt-10 inline-block rounded-full bg-gold px-8 py-4 font-medium text-ink transition-colors hover:bg-goldlight"
        >
          Create your account
        </Link>
      </section>
    </main>
  );
}
