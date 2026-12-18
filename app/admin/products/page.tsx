import type { Metadata } from "next";
import ProductsManager from "@/components/admin/ProductsManager";

export const metadata: Metadata = { title: "Products" };

/** Shell only. Admin check is in app/admin/layout; data and writes go through /api/admin/** (403 otherwise). */
export default function AdminProductsPage() {
  return (
    <section>
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Admin</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Products</h1>
      <p className="mt-3 max-w-md text-cream/70">
        Prices, stock, photos, flags and order. Size, badge and shipping come from the product&apos;s category.
      </p>
      <ProductsManager />
    </section>
  );
}
