import type { Metadata } from "next";
import CategoriesManager from "@/components/admin/CategoriesManager";

export const metadata: Metadata = { title: "Categories" };

/** Shell only. Admin check is in app/admin/layout; data and writes go through /api/admin/** (403 otherwise). */
export default function AdminCategoriesPage() {
  return (
    <section>
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Admin</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Categories</h1>
      <p className="mt-3 max-w-md text-cream/70">
        Add, hide, reorder and photograph collections. Changes show on the shop within seconds.
      </p>
      <CategoriesManager />
    </section>
  );
}
