"use client";

// Safe to restyle. Shown when a page throws while rendering; the header and footer stay in place.
// "Try again" re-renders the segment (Next's reset), the other button goes to the shop.

import Link from "next/link";

type Props = { error: Error & { digest?: string }; reset: () => void };

export default function ErrorPage({ reset }: Props) {
  return (
    <main className="container-lux flex min-h-[70svh] items-center py-20">
      <div className="card-glass w-full max-w-xl p-8 md:p-12" role="alert">
        <p className="eyebrow">AL QADIR</p>
        <h1 className="h1 mt-5">Something went wrong.</h1>
        <div className="mt-10 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/shop" className="btn-outline">
            Shop all
          </Link>
        </div>
      </div>
    </main>
  );
}
