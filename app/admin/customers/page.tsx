import type { Metadata } from "next";
import CustomersSearch from "@/components/admin/CustomersSearch";

export const metadata: Metadata = { title: "Customers" };

/** Shell only. Data comes from /api/admin/customers with the admin's cookie session (403 otherwise). */
export default function AdminCustomersPage() {
  return (
    <section>
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Admin</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
        Customers
      </h1>
      <p className="mt-3 max-w-md text-cream/70">Search by name, phone or email. Call or WhatsApp in one tap.</p>
      <CustomersSearch />
    </section>
  );
}
