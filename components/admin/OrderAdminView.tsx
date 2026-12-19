// Safe to restyle. One order in admin: invoice (timeline, items, totals, address), customer Call and WhatsApp
// (support only: the settings prefill, never price, cart or order details), courier choice, status + AWB.

"use client";

import { useCallback, useEffect, useState } from "react";
import CourierPicker from "@/components/admin/CourierPicker";
import OrderStatusPanel from "@/components/admin/OrderStatusPanel";
import OrderCard from "@/components/orders/OrderCard";
import { FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import type { AdminOrder } from "@/lib/admin-orders";
import { formatINR } from "@/lib/catalog";

type Data = { order: AdminOrder; call_url: string | null; whatsapp_url: string | null };

const box = "rounded-2xl border border-gold/20 bg-card p-5 md:p-8 print:hidden";
const h2 = "font-serif text-xl font-semibold text-cream";
const pill = "rounded-full border border-gold/40 px-6 py-3 text-[13px] uppercase tracking-[0.14em] text-gold hover:border-gold";

export default function OrderAdminView({ orderNumber }: { orderNumber: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const r = await adminRequest<Data>(`/api/admin/orders/${encodeURIComponent(orderNumber)}`);
    if (!r.ok) return setError(r.error);
    setError("");
    setData(r);
  }, [orderNumber]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <FormNote tone="error">{error}</FormNote>;
  if (!data) return <p className="mt-10 text-cream/60">Loading order</p>;
  const { order } = data;

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap gap-3 print:hidden">
        {data.call_url && <a href={data.call_url} className={pill}>Call customer</a>}
        {data.whatsapp_url && (
          <a href={data.whatsapp_url} target="_blank" rel="noopener noreferrer" className={pill}>WhatsApp customer</a>
        )}
        <button type="button" onClick={() => window.print()} className={pill}>Print invoice</button>
      </div>

      <section className={box} aria-labelledby="courier">
        <h2 id="courier" className={h2}>Courier</h2>
        {order.shipping.awb && (
          <p className="mt-2 break-words text-cream/70">
            {order.shipping.courier} | AWB {order.shipping.awb}
            {order.shipping_charge !== null && ` | our cost ${formatINR(Number(order.shipping_charge))}`}
          </p>
        )}
        <div className="mt-4">
          {order.status === "delivered" || order.status === "cancelled" ? (
            <p className="text-cream/60">This order is {order.status_label.toLowerCase()}.</p>
          ) : (
            <CourierPicker orderNumber={order.order_number} booked={!!order.shipping.awb} onBooked={() => void load()} />
          )}
        </div>
      </section>

      <section className={box} aria-labelledby="status">
        <h2 id="status" className={h2}>Status</h2>
        <div className="mt-4">
          <OrderStatusPanel order={order} onChanged={() => void load()} />
        </div>
      </section>

      <OrderCard order={order} />
      {order.notes && <p className="text-[13px] text-cream/60">Note: {order.notes}</p>}
    </div>
  );
}
