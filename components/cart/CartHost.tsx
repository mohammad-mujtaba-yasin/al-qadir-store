// Logic only, nothing to restyle here (the look lives in CartDrawer). Mounted once in app/layout.tsx.
// The drawer code is downloaded only the first time someone opens the cart, so pages stay light.

"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useDrawerOpen } from "@/lib/cart-store";
import type { Contact, SiteFees } from "@/lib/links";

const CartDrawer = dynamic(() => import("@/components/cart/CartDrawer"), { ssr: false });

type Props = { contact: Contact; fees: SiteFees };

export default function CartHost({ contact, fees }: Props) {
  const open = useDrawerOpen();
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (open) setOpened(true);
  }, [open]);

  return opened ? <CartDrawer open={open} contact={contact} fees={fees} /> : null;
}
