import type { Metadata } from "next";
import AdminTitle from "@/components/admin/AdminTitle";
import SettingsForm from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings" };

/** Shell only: no text here (see AdminTitle). Admin check is in app/admin/layout; data comes from /api/admin/** (403 otherwise). */
export default function Page() {
  return (
    <section>
      <AdminTitle page="settings" />
      <SettingsForm />
    </section>
  );
}
