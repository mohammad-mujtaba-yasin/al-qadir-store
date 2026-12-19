import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import AdminHome from "@/components/admin/AdminHome";

export const metadata: Metadata = { title: "Admin" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function Page() {
  return (
    <section>
      <AdminTitle page="home" />
      <AdminHome />
    </section>
  );
}
