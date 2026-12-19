// Safe to restyle: classes and markup. Guest order tracking: order number + the phone or email used at
// checkout, sent to POST /api/orders/track. The answer never includes the delivery address.

"use client";

import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import OrderCard from "@/components/orders/OrderCard";
import { Button, Field, FormNote } from "@/components/ui/Form";
import type { OrderView } from "@/lib/types";

export default function TrackForm() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("order") ?? "");
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState<OrderView | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_number: orderNumber.trim().toUpperCase(), contact: contact.trim() }),
      });
      const body = (await res.json()) as { ok: boolean; order?: OrderView; error?: string };
      if (!body.ok || !body.order) throw new Error(body.error ?? "No order found.");
      setOrder(body.order);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : "No order found.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-10 space-y-10">
      <form onSubmit={submit} className="grid gap-5 rounded-2xl border border-gold/20 bg-card/25 p-5 md:grid-cols-[1fr_1fr_auto] md:items-end md:p-8">
        <Field label="Order number" name="order_number" value={orderNumber} placeholder="AQ-241219-7KQ3MX" onChange={(e) => setOrderNumber(e.target.value)} required />
        <Field label="Phone or email" name="contact" value={contact} placeholder="Used at checkout" onChange={(e) => setContact(e.target.value)} required />
        <Button type="submit" pending={pending}>
          Track
        </Button>
      </form>
      <FormNote tone="error">{error}</FormNote>
      {order && <OrderCard order={order} />}
    </div>
  );
}
