import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrderActions from "@/components/orders/OrderActions";
import OrderCard from "@/components/orders/OrderCard";
import ReviewForm from "@/components/orders/ReviewForm";
import { requireUser } from "@/lib/auth";
import { orderNumberSchema } from "@/lib/checkout";
import { getMyOrders } from "@/lib/my-orders";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ order_number: string }> };

/**
 * Private order page: timeline, items, totals, address (the invoice, printable), Buy again, and a review
 * form per product once delivered. Another customer's order is a 404 here (RLS returns nothing).
 */
export default async function AccountOrderPage({ params }: Props) {
  const raw = decodeURIComponent((await params).order_number);
  const session = await requireUser(`/account/orders/${encodeURIComponent(raw)}`);
  const orderNumber = orderNumberSchema.safeParse(raw);
  if (!orderNumber.success) notFound();
  const [order] = await getMyOrders(session, orderNumber.data);
  if (!order) notFound();

  const reviewable = order.status === "delivered" ? order.items.filter((i) => i.product_id) : [];
  return (
    <main className="mx-auto max-w-4xl px-5 py-16 md:px-8 md:py-24">
      <Link href="/account/orders" className="text-[13px] uppercase tracking-[0.14em] text-floral/50 hover:text-bone print:hidden">
        Your orders
      </Link>
      <h1 className="mt-4 h1">Invoice</h1>
      <p className="mt-2 text-[13px] text-floral/60">AL QADIR | Prices include all taxes.</p>
      <div className="mt-8">
        <OrderCard order={order}>
          <OrderActions order={order} />
        </OrderCard>
      </div>

      {reviewable.length > 0 && (
        <section className="mt-12 space-y-8 print:hidden" aria-labelledby="review-heading">
          <h2 id="review-heading" className="h2">
            Review your fragrances
          </h2>
          {reviewable.map((item) => (
            <div key={item.product_id} className="surface">
              <ReviewForm productId={item.product_id as string} name={item.name} />
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
