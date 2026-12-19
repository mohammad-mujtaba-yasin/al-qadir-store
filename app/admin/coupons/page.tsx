import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import CouponsManager from "@/components/admin/CouponsManager";

export const metadata: Metadata = { title: "Coupons" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function AdminCouponsPage() {
  return (
    <section>
      <AdminTitle page="coupons" />
      <CouponsManager />
    </section>
  );
}
