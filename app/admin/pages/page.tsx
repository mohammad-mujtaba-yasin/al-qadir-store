import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import PagesEditor from "@/components/admin/PagesEditor";

export const metadata: Metadata = { title: "Pages" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function Page() {
  return (
    <section>
      <AdminTitle page="pages" />
      <PagesEditor />
    </section>
  );
}
