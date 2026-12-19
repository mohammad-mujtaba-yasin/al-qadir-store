import type { Metadata } from "next";
import CheckoutForm, { type SavedAddress } from "@/components/checkout/CheckoutForm";
import type { AddressValues } from "@/components/checkout/AddressFields";
import { getAccountData } from "@/lib/account";
import { getSession } from "@/lib/auth";
import { razorpayEnabled } from "@/lib/order-secrets";
import { getFees } from "@/lib/site";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

// Private and per visitor: a signed-in customer gets their saved addresses. Guests are welcome.
export const dynamic = "force-dynamic";

const EMPTY: AddressValues = { name: "", phone: "", email: "", address_line1: "", address_line2: "", city: "", state: "", pincode: "" };

export default async function CheckoutPage() {
  const [session, fees] = await Promise.all([getSession(), getFees()]);
  let defaults = EMPTY;
  let addresses: SavedAddress[] = [];

  if (session) {
    const { profile, addresses: rows } = await getAccountData(session);
    addresses = rows.map(({ id, name, phone, address_line1, address_line2, city, state, pincode }) => ({
      id, name, phone, address_line1, address_line2: address_line2 ?? "", city, state, pincode,
    }));
    const main = addresses[0];
    defaults = {
      ...EMPTY,
      ...(main ? { ...main, id: undefined } : {}),
      name: main?.name ?? profile?.name ?? "",
      phone: main?.phone ?? profile?.phone ?? "",
      email: session.user.email ?? profile?.email ?? "",
    };
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Secure checkout</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">Checkout</h1>
      <p className="mt-3 max-w-md text-cream/70">
        {session ? "Signed in. Your order will appear in your account." : "No account needed. We link the order to your email."}
      </p>
      <CheckoutForm defaults={defaults} addresses={addresses} razorpay={razorpayEnabled()} fees={fees} />
    </main>
  );
}
