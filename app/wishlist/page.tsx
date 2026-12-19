import type { Metadata } from "next";
import WishlistView from "@/components/wishlist/WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false, follow: false } };

/** Static shell. The list lives in this browser (and the account when signed in); see WishlistView. */
export default function WishlistPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Saved for later</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Wishlist</h1>
      <WishlistView />
    </main>
  );
}
