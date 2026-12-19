import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Not found", robots: { index: false, follow: false } };

/** Wrong URL or hidden product: same glass + palette as the rest of the site, with ways back. */
export default function NotFound() {
  return (
    <main className="relative isolate overflow-hidden">
      <div className="hero-glow absolute inset-0 -z-10" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden" aria-hidden="true">
        <p className="ghost-word text-center">404</p>
      </div>
      <div className="container-lux flex min-h-[70svh] items-center py-20">
        <div className="card-glass w-full max-w-xl p-8 md:p-12">
          <p className="eyebrow">404</p>
          <h1 className="h1 mt-5">This page could not be found.</h1>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary">
              Shop all
            </Link>
            <Link href="/" className="btn-outline">
              AL QADIR
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
