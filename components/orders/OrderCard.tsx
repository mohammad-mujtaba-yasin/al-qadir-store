// Safe to restyle: classes and markup. One order (from lib/orders.ts): status timeline, items, totals and,
// for the signed-in owner only, the delivery address. Shared by /track and /account/orders. Prices are the
// ones saved on the order, never recalculated here.

import Link from "next/link";
import OrderTimeline from "@/components/orders/OrderTimeline";
import { formatINR } from "@/lib/catalog";
import { productHref } from "@/lib/links";
import type { OrderView } from "@/lib/types";

type Props = { order: OrderView; children?: React.ReactNode };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const row = "flex items-baseline justify-between gap-4";
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function OrderCard({ order, children }: Props) {
  return (
    <article className="rounded-2xl border border-gold/20 bg-card/25 p-5 md:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="min-w-0">
          <p className={`${small} text-gold`}>{order.status_label}</p>
          <h2 className="mt-1 break-all font-serif text-2xl font-semibold text-cream">{order.order_number}</h2>
        </div>
        <p className="text-[13px] text-cream/60">
          {day.format(new Date(order.placed_at))} | {order.payment_label}
        </p>
      </div>

      <div className="mt-8">
        <OrderTimeline order={order} />
      </div>

      <ul className="mt-8 divide-y divide-gold/10 border-t border-gold/20">
        {order.items.map((item, i) => (
          <li key={`${item.name}-${i}`} className={`${row} py-4`}>
            <span className="min-w-0 break-words text-cream">
              {item.slug ? (
                <Link href={productHref(item.slug)} className="hover:text-gold">
                  {item.name}
                </Link>
              ) : (
                item.name
              )}
              <span className="text-cream/50"> x {item.qty}</span>
            </span>
            <span className="text-cream">{formatINR(item.lineTotal)}</span>
          </li>
        ))}
      </ul>

      <dl className="space-y-2 border-t border-gold/20 pt-4 text-cream/80">
        <div className={row}><dt>Subtotal</dt><dd>{formatINR(order.subtotal)}</dd></div>
        {order.discount > 0 && (
          <div className={row}><dt>Coupon {order.coupon_code}</dt><dd className="text-gold">-{formatINR(order.discount)}</dd></div>
        )}
        <div className={row}><dt>Shipping</dt><dd>{order.shipping_fee === 0 ? "Free" : formatINR(order.shipping_fee)}</dd></div>
        {order.cod_fee > 0 && <div className={row}><dt>Cash on delivery fee</dt><dd>{formatINR(order.cod_fee)}</dd></div>}
        <div className={`${row} border-t border-gold/20 pt-3 font-serif text-xl font-semibold text-cream`}>
          <dt>Total</dt>
          <dd>{formatINR(order.total)}</dd>
        </div>
      </dl>

      {order.address && (
        <div className="mt-6 border-t border-gold/20 pt-6 text-cream/70">
          <p className={`${small} text-gold`}>Delivering to</p>
          <p className="mt-2 text-cream">{order.address.name}</p>
          {order.address.lines.map((line) => (
            <p key={line} className="break-words">{line}</p>
          ))}
          <p>+91 {order.address.phone}</p>
        </div>
      )}
      {children}
    </article>
  );
}
