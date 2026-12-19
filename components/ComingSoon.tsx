// Safe to restyle. Temporary frame for routes that are linked from the header/footer but not built yet
// (/gifting, /track, /about). Each page that uses it will be replaced on its own day.

import Link from "next/link";

type Props = { eyebrow: string; title: string; body: string };

export default function ComingSoon({ eyebrow, title, body }: Props) {
  return (
    <main className="relative overflow-hidden">
      <div className="bg-pattern absolute inset-0 opacity-5" aria-hidden="true" />
      <section className="relative container-lux section">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-xl h1">
          {title}
        </h1>
        <p className="mt-3 max-w-md text-floral/70">{body}</p>
        <Link
          href="/shop"
          className="mt-10 btn-primary"
        >
          Shop the collection
        </Link>
      </section>
    </main>
  );
}
