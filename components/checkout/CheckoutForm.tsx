// Safe to restyle: classes and markup. The checkout: address (or a saved one), payment choice, coupon and
// totals. Every price shown comes from the server quote; placing the order re-prices again on the server.
// Guests can check out; the order is linked to the account that owns the email.

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import CartSummary from "@/components/cart/CartSummary";
import { useCartQuote } from "@/components/cart/useCartQuote";
import AddressFields, { type AddressValues } from "@/components/checkout/AddressFields";
import PaymentChoice from "@/components/checkout/PaymentChoice";
import { placeOrder } from "@/components/checkout/placeOrder";
import { FormNote } from "@/components/ui/Form";
import { useCartItems, useCoupon } from "@/lib/cart-store";
import { formatINR } from "@/lib/catalog";
import type { SiteFees } from "@/lib/links";

export type SavedAddress = Omit<AddressValues, "email"> & { id: string };
type Props = { defaults: AddressValues; addresses: SavedAddress[]; razorpay: boolean; fees: SiteFees };

const CHECKS: [keyof AddressValues, RegExp, string][] = [
  ["name", /^.{3,60}$/, "Enter at least 3 letters"],
  ["phone", /^[6-9]\d{9}$/, "Enter a 10 digit mobile number"],
  ["email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email"],
  ["address_line1", /^.{10,200}$/, "Enter at least 10 characters"],
  ["city", /^.{2,60}$/, "Enter your city"],
  ["state", /^.{2,60}$/, "Enter your state"],
  ["pincode", /^[1-9]\d{5}$/, "Enter a 6 digit pincode"],
];

export default function CheckoutForm({ defaults, addresses, razorpay, fees }: Props) {
  const router = useRouter();
  const items = useCartItems();
  const code = useCoupon();
  const [values, setValues] = useState<AddressValues>(defaults);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<"prepaid" | "cod">(razorpay ? "prepaid" : "cod");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const { quote, error } = useCartQuote(items, code, true, method);

  const set = (key: keyof AddressValues, value: string) => setValues((v) => ({ ...v, [key]: value }));
  const pickSaved = (id: string) => {
    const saved = addresses.find((a) => a.id === id);
    if (saved) setValues((v) => ({ ...v, ...saved }));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const found = Object.fromEntries(
      CHECKS.filter(([key, re]) => !re.test(values[key].trim())).map(([key, , text]) => [key, text]),
    );
    setErrors(found);
    if (Object.keys(found).length > 0) return setMessage("Please check the highlighted fields.");
    setPending(true);
    setMessage("");
    try {
      const orderNumber = await placeOrder({ ...values, code: code || undefined, items }, method);
      router.push(`/checkout/success?order=${encodeURIComponent(orderNumber)}`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not place the order.");
      setPending(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-gold/20 bg-card p-5 md:p-8">
        <p className="text-cream/70">Your cart is empty.</p>
        <Link href="/shop" className="mt-6 inline-block rounded-full bg-gold px-8 py-4 font-medium text-ink hover:bg-goldlight">
          Shop the collection
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]">
      <div className="min-w-0 space-y-8">
        {addresses.length > 0 && (
          <label className="block">
            <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Saved address</span>
            <select
              onChange={(event) => pickSaved(event.target.value)}
              defaultValue=""
              className="mt-2 w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream focus:border-gold"
            >
              <option value="">Choose a saved address</option>
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}, {a.city} {a.pincode}
                </option>
              ))}
            </select>
          </label>
        )}
        <AddressFields values={values} errors={errors} onChange={set} />
        <PaymentChoice method={method} onChange={setMethod} razorpay={razorpay} codFee={fees.codFee} />
      </div>

      <aside className="h-fit space-y-5 rounded-2xl border border-gold/20 bg-card p-5 md:p-8 lg:sticky lg:top-28">
        <h2 className="font-serif text-xl font-semibold text-cream">Your order</h2>
        {error && <FormNote tone="error">{error}</FormNote>}
        {!quote ? (
          <p className="text-cream/60">Loading prices</p>
        ) : (
          <>
            <ul className="space-y-2 text-[13px] text-cream/80">
              {quote.lines.map((line) => (
                <li key={line.id} className="flex justify-between gap-4">
                  <span className="min-w-0 break-words">{line.name} x {line.qty}</span>
                  <span>{formatINR(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <CartSummary quote={quote} fees={fees} code={code} />
          </>
        )}
        <FormNote tone="error">{message}</FormNote>
        <button
          type="submit"
          disabled={pending || !quote || quote.lines.length === 0}
          className="w-full rounded-full bg-gold px-8 py-4 font-medium text-ink transition-colors hover:bg-goldlight disabled:opacity-60"
        >
          {pending ? "Placing your order" : method === "cod" ? `Place order${quote ? `, ${formatINR(quote.total)}` : ""}` : `Pay${quote ? ` ${formatINR(quote.total)}` : ""}`}
        </button>
      </aside>
    </form>
  );
}
