// Logic only. Asks POST /api/cart/quote for server prices whenever the cart or coupon changes (debounced),
// and drops lines the server reports as hidden or sold out from the stored cart.

"use client";

import { useEffect, useState } from "react";
import { cart } from "@/lib/cart-store";
import type { CartItem, CartQuote } from "@/lib/types";

type State = { quote: CartQuote | null; loading: boolean; error: string };

export function useCartQuote(items: CartItem[], code: string, active: boolean, paymentMethod?: "prepaid" | "cod"): State {
  const [state, setState] = useState<State>({ quote: null, loading: false, error: "" });
  const key = JSON.stringify(items) + code + (paymentMethod ?? "");

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setState((s) => ({ ...s, loading: true }));
      try {
        const res = await fetch("/api/cart/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items, code: code || undefined, payment_method: paymentMethod }),
          signal: controller.signal,
        });
        const body = (await res.json()) as { ok: boolean; quote?: CartQuote; error?: string };
        if (!body.ok || !body.quote) throw new Error(body.error ?? "Could not load prices.");
        cart.prune(body.quote.removed);
        setState({ quote: body.quote, loading: false, error: "" });
      } catch (error) {
        if (controller.signal.aborted) return;
        setState((s) => ({ ...s, loading: false, error: error instanceof Error ? error.message : "Could not load prices." }));
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // `key` covers items + code; the arrays themselves change identity on every store read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, active]);

  return state;
}
