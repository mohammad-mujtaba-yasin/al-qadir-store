import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import HomepageManager from "@/components/admin/HomepageManager";

export const metadata: Metadata = { title: "Homepage" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function AdminHomepagePage() {
  return (
    <section>
      <AdminTitle page="homepage" />
      <HomepageManager />
    </section>
  );
}
