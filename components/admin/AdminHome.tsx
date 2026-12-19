// Safe to restyle. Admin home: a few counts from /api/admin/stats with links to where the work is.

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";

type Counts = { toShip: number; todayOrders: number; lowStock: number; reviews: number; products: number; categories: number; needsRefund: number };

const TILES: { key: keyof Counts; label: string; href: string }[] = [
  { key: "needsRefund", label: "Paid, needs refund", href: "/admin/orders" },
  { key: "toShip", label: "Orders to ship", href: "/admin/orders" },
  { key: "todayOrders", label: "Orders today", href: "/admin/orders" },
  { key: "lowStock", label: "Low stock (5 or less)", href: "/admin/products" },
  { key: "reviews", label: "Reviews to approve", href: "/admin/products" },
  { key: "products", label: "Live products", href: "/admin/products" },
  { key: "categories", label: "Live categories", href: "/admin/categories" },
];

export default function AdminHome() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void adminRequest<{ counts: Counts }>("/api/admin/stats").then((r) => (r.ok ? setCounts(r.counts) : setError(r.error)));
  }, []);

  return (
    <div className="mt-10">
      <FormNote tone="error">{error}</FormNote>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {TILES.map((tile) => (
          <li key={tile.key}>
            <Link href={tile.href} className="block rounded-2xl border border-gold/20 bg-card p-5 hover:border-gold md:p-8">
              <span className="block font-serif text-[40px] font-bold leading-[48px] text-cream">{counts ? counts[tile.key] : "-"}</span>
              <span className="mt-1 block text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">{tile.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[13px] uppercase tracking-[0.14em]">
        <Link href="/admin/pages" className="text-gold hover:text-goldlight">Pages</Link>
        <Link href="/admin/settings" className="text-gold hover:text-goldlight">Settings</Link>
        <Link href="/admin/homepage" className="text-gold hover:text-goldlight">Homepage</Link>
        <Link href="/admin/coupons" className="text-gold hover:text-goldlight">Coupons</Link>
      </div>
    </div>
  );
}
