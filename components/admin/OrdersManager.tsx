// Safe to restyle. Admin order list: search (order number, name, phone, email) + status filter, 20 a page.
// Data from /api/admin/orders (403 otherwise). Confirmed orders only.

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Field, FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import type { AdminOrder } from "@/lib/admin-orders";
import { formatINR } from "@/lib/catalog";

type List = { orders: AdminOrder[]; matched: number; page: number; pageSize: number };

const STATUSES = [["", "All"], ["placed", "Placed"], ["packed", "Packed"], ["shipped", "Shipped"], ["out_for_delivery", "Out for delivery"], ["delivered", "Delivered"], ["cancelled", "Cancelled"], ["needs_refund", "Paid, needs refund"]];
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });

export default function OrdersManager() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<List | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(async () => {
      const params = new URLSearchParams({ q: q.trim(), status, page: String(page) });
      const result = await adminRequest<List>(`/api/admin/orders?${params}`);
      if (!result.ok) return setError(result.error);
      setError("");
      setData(result);
    }, 250);
    return () => clearTimeout(timer);
  }, [q, status, page]);

  const pages = data ? Math.max(1, Math.ceil(data.matched / data.pageSize)) : 1;
  return (
    <div className="mt-10 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <Field label="Search" name="q" type="search" value={q} placeholder="Order number, name, phone or email" className="w-full md:max-w-md" onChange={(e) => (setQ(e.target.value), setPage(1))} />
        <label className="block">
          <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Status</span>
          <select value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} className="mt-2 w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream focus:border-gold md:w-56">
            {STATUSES.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>
      <FormNote tone="error">{error}</FormNote>
      {!data ? (
        <p className="text-cream/60">Loading orders</p>
      ) : data.orders.length === 0 ? (
        <p className="rounded-2xl border border-gold/20 bg-card p-5 text-cream/70">No orders found.</p>
      ) : (
        <ul className="space-y-3">
          {data.orders.map((o) => (
            <li key={o.id}>
              <Link href={`/admin/orders/${encodeURIComponent(o.order_number)}`} className="flex flex-wrap items-baseline justify-between gap-3 rounded-2xl border border-gold/20 bg-card p-5 hover:border-gold">
                <span className="min-w-0">
                  <span className="block text-[13px] uppercase tracking-[0.14em] text-gold">
                    {o.status_label} | {o.payment_method === "cod" ? "COD" : o.payment_status === "paid" ? "Paid" : "Unpaid"}
                    {o.shipping.awb ? ` | AWB ${o.shipping.awb}` : ""}
                  </span>
                  <span className="mt-1 block break-all font-serif text-lg font-semibold text-cream">{o.order_number}</span>
                  <span className="text-[13px] text-cream/60">{day.format(new Date(o.placed_at))} | {o.address?.name} | {o.address?.lines.at(-1)}</span>
                </span>
                <span className="font-serif text-xl text-cream">{formatINR(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-between border-t border-gold/20 pt-4 text-[13px] text-cream/60">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="text-gold disabled:text-cream/30">Previous</button>
          <span>Page {page} of {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className="text-gold disabled:text-cream/30">Next</button>
        </div>
      )}
    </div>
  );
}
