import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Track your order" };

/** Placeholder until its own day. Static. */
export default function Page() {
  return <ComingSoon eyebrow="Orders" title="Track your order" body="Order tracking opens with checkout. For now, call or WhatsApp us with your order details." />;
}
