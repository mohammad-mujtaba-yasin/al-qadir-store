import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = { title: "About AL QADIR" };

/** Placeholder until its own day. Static. */
export default function Page() {
  return <ComingSoon eyebrow="Our story" title="About AL QADIR" body="Pure, alcohol-free attar and bakhoor, shared without shortcuts. The full story is on its way." />;
}
