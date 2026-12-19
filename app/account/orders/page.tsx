import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { formatINR } from "@/lib/catalog";
import { getMyOrders } from "@/lib/my-orders";

export const metadata: Metadata = { title: "Your orders", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Private: the signed-in customer's confirmed orders (RLS: own rows only). */
export default async function AccountOrdersPage() {
  const session = await requireUser("/account/orders");
  const orders = await getMyOrders(session);

  return (
    <main className="mx-auto max-w-4xl px-5 py-16 md:px-8 md:py-24">
      <Link href="/account" className="text-[13px] uppercase tracking-[0.14em] text-cream/50 hover:text-gold">
        Account
      </Link>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Your orders</h1>
      {orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-gold/20 bg-card/25 p-5 md:p-8">
          <p className="text-cream/70">No orders yet.</p>
          <Link href="/shop" className="mt-6 inline-block rounded-full bg-cream px-8 py-4 font-medium text-ink hover:bg-bone">
            Shop the collection
          </Link>
        </div>
      ) : (
        <ul className="mt-10 space-y-4">
          {orders.map((order) => (
            <li key={order.order_number}>
              <Link
                href={`/account/orders/${encodeURIComponent(order.order_number)}`}
                className="flex flex-wrap items-baseline justify-between gap-3 rounded-2xl border border-gold/20 bg-card/25 p-5 hover:border-gold md:p-8"
              >
                <span className="min-w-0">
                  <span className="block text-[13px] uppercase tracking-[0.14em] text-gold">{order.status_label}</span>
                  <span className="mt-1 block break-all font-serif text-xl font-semibold text-cream">{order.order_number}</span>
                  <span className="text-[13px] text-cream/60">
                    {day.format(new Date(order.placed_at))} | {order.items.reduce((n, i) => n + i.qty, 0)} items
                  </span>
                </span>
                <span className="font-serif text-xl text-cream">{formatINR(order.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
