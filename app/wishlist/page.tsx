import type { Metadata } from "next";
import WishlistView from "@/components/wishlist/WishlistView";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false, follow: false } };

/** Static shell. The list lives in this browser (and the account when signed in); see WishlistView. */
export default function WishlistPage() {
  return (
    <main className="container-lux section">
      <p className="eyebrow">Saved for later</p>
      <h1 className="mt-4 h1">Wishlist</h1>
      <WishlistView />
    </main>
  );
}
