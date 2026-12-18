import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import ProductsManager from "@/components/admin/ProductsManager";

export const metadata: Metadata = { title: "Products" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function AdminProductsPage() {
  return (
    <section>
      <AdminTitle page="products" />
      <ProductsManager />
    </section>
  );
}
