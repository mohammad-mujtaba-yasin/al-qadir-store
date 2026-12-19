import type { Metadata } from "next";
import Link from "next/link";
import OrderAdminView from "@/components/admin/OrderAdminView";

export const metadata: Metadata = { title: "Order" };

type Props = { params: Promise<{ number: string }> };

/** Shell only: the order loads from /api/admin/orders/:number (403 otherwise). Admin check is in app/admin/layout. */
export default async function AdminOrderPage({ params }: Props) {
  const number = decodeURIComponent((await params).number);
  return (
    <section>
      <Link href="/admin/orders" className="text-[13px] uppercase tracking-[0.14em] text-cream/50 hover:text-gold print:hidden">
        Orders
      </Link>
      <OrderAdminView orderNumber={number} />
    </section>
  );
}
