import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import OrdersManager from "@/components/admin/OrdersManager";

export const metadata: Metadata = { title: "Orders" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function AdminOrdersPage() {
  return (
    <section>
      <AdminTitle page="orders" />
      <OrdersManager />
    </section>
  );
}
