import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = { title: "Gifting" };

/** Placeholder until its own day. Static. */
export default function Page() {
  return <ComingSoon eyebrow="Coming soon" title="Gifting" body="Boxed attar and bakhoor for Eid, weddings and thank-yous. Until then, message us on WhatsApp to plan a gift." />;
}
