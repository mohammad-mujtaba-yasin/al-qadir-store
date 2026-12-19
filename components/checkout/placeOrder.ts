// Logic only, nothing to restyle. Runs the order flow in the browser, talking only to our own API:
// create (server re-prices from the DB) -> COD confirm, or Razorpay order -> Razorpay popup -> verify.
// Razorpay's checkout.js is downloaded only here, when someone actually pays online (never for COD).
// The cart is emptied only after the server says the order is confirmed.

"use client";

import { cart } from "@/lib/cart-store";

type Json = Record<string, unknown>;
type Created = { order_id: string; order_number: string; token: string };
type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (options: Json) => { open: () => void; on: (event: string, cb: () => void) => void };

async function post<T>(url: string, body: Json): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as Json;
  if (!res.ok || !data.ok) throw new Error(typeof data.error === "string" ? data.error : "Something went wrong. Please try again.");
  return data as T;
}

let scriptPromise: Promise<RazorpayCtor> | null = null;
function loadRazorpay(): Promise<RazorpayCtor> {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve((window as unknown as { Razorpay: RazorpayCtor }).Razorpay);
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load the payment window. Check your connection and try again."));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

async function payOnline(created: Created): Promise<void> {
  const ref = { order_id: created.order_id, token: created.token };
  const [Razorpay, order] = await Promise.all([
    loadRazorpay(),
    post<{ key: string; razorpay_order_id: string; amount: number; currency: string; prefill: Json }>(
      "/api/checkout/razorpay/order",
      ref,
    ),
  ]);
  const response = await new Promise<RazorpayResponse>((resolve, reject) => {
    const popup = new Razorpay({
      key: order.key,
      order_id: order.razorpay_order_id,
      amount: order.amount,
      currency: order.currency,
      name: "AL QADIR",
      description: `Order ${created.order_number}`,
      prefill: order.prefill,
      theme: { color: "#11120D" },
      handler: resolve,
      modal: { ondismiss: () => reject(new Error("Payment was not completed. You can try again.")) },
    });
    popup.on("payment.failed", () => reject(new Error("The payment failed. No money was taken. Please try again.")));
    popup.open();
  });
  await post("/api/checkout/razorpay/verify", { ...ref, ...response });
}

/** Places the order; resolves with the order number once it is confirmed (paid or COD). */
export async function placeOrder(form: Json, method: "prepaid" | "cod"): Promise<string> {
  const created = await post<Created>("/api/checkout/create", { ...form, payment_method: method });
  if (method === "cod") await post("/api/checkout/cod/confirm", { order_id: created.order_id, token: created.token });
  else await payOnline(created);
  cart.clear();
  cart.setCoupon("");
  return created.order_number;
}
