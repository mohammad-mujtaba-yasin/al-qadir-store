import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import CategoriesManager from "@/components/admin/CategoriesManager";

export const metadata: Metadata = { title: "Categories" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function AdminCategoriesPage() {
  return (
    <section>
      <AdminTitle page="categories" />
      <CategoriesManager />
    </section>
  );
}
