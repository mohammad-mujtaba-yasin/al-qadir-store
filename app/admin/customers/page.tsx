import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import CustomersSearch from "@/components/admin/CustomersSearch";

export const metadata: Metadata = { title: "Customers" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function AdminCustomersPage() {
  return (
    <section>
      <AdminTitle page="customers" />
      <CustomersSearch />
    </section>
  );
}
