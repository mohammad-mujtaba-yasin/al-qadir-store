// Safe to restyle. Move an order along (status), refresh courier tracking, and the manual AWB fallback for
// when Shiprocket cannot book. PATCH /api/admin/orders/:number and GET /api/shipping/track.

"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import type { AdminOrder } from "@/lib/admin-orders";

type Props = { order: AdminOrder; onChanged: () => void };

const STATUSES = [["placed", "Placed"], ["packed", "Packed"], ["shipped", "Shipped"], ["out_for_delivery", "Out for delivery"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]];

export default function OrderStatusPanel({ order, onChanged }: Props) {
  const [note, setNote] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const url = `/api/admin/orders/${encodeURIComponent(order.order_number)}`;

  async function run(task: Promise<{ ok: boolean; error?: string } & Record<string, unknown>>, done: string) {
    setBusy(true);
    const r = await task;
    setBusy(false);
    setNote(r.ok ? { tone: "info", text: done } : { tone: "error", text: r.error ?? "Failed" });
    if (r.ok) onChanged();
  }

  const manual = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    void run(adminRequest(url, "PATCH", { awb: form.awb, courier_name: form.courier_name }), "AWB saved.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Status</span>
          <select
            defaultValue={order.status}
            key={order.status}
            disabled={busy}
            onChange={(e) => void run(adminRequest(url, "PATCH", { order_status: e.target.value }), "Status updated.")}
            className="mt-2 rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream focus:border-gold"
          >
            {STATUSES.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        {order.payment_method === "cod" && order.payment_status !== "paid" && order.status === "delivered" && (
          <Button type="button" variant="outline" disabled={busy} onClick={() => void run(adminRequest(url, "PATCH", { payment_status: "paid" }), "Marked COD as collected.")}>
            COD collected
          </Button>
        )}
        {order.shipping.awb && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void run(adminRequest(`/api/shipping/track?order_number=${encodeURIComponent(order.order_number)}`), "Tracking refreshed.")}
          >
            Refresh tracking
          </Button>
        )}
      </div>

      <form onSubmit={manual} className="grid gap-4 border-t border-gold/20 pt-6 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <Field label="Manual AWB (fallback)" name="awb" defaultValue={order.shipping.awb ?? ""} placeholder="Only if Shiprocket cannot book" />
        <Field label="Courier name" name="courier_name" defaultValue={order.shipping.courier ?? ""} />
        <Button type="submit" variant="outline" pending={busy}>
          Save AWB
        </Button>
      </form>
      <FormNote tone={note?.tone ?? "info"}>{note?.text}</FormNote>
    </div>
  );
}
