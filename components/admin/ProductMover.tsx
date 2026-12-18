"use client";

// Safe to restyle. Lists one category's products with a "Move to" picker (PATCH /api/admin/products/:id).

import { useState } from "react";
import type { AdminCategory } from "@/lib/admin-categories";
import { adminRequest } from "@/lib/admin-fetch";

type Props = { category: AdminCategory; categories: AdminCategory[]; onChanged: () => void; onError: (message: string) => void };

export default function ProductMover({ category, categories, onChanged, onError }: Props) {
  const [busyId, setBusyId] = useState<string | null>(null);

  async function move(productId: string, categoryId: string) {
    if (!categoryId || busyId) return;
    setBusyId(productId);
    const result = await adminRequest(`/api/admin/products/${productId}`, "PATCH", { category_id: categoryId });
    setBusyId(null);
    if (!result.ok) return onError(result.error);
    onChanged();
  }

  if (category.products.length === 0) {
    return <p className="text-[13px] leading-5 text-cream/50">No products in this category.</p>;
  }

  return (
    <ul className="divide-y divide-gold/10">
      {category.products.map((product) => (
        <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <span className={`min-w-0 break-words ${product.is_active ? "text-cream" : "text-cream/40"}`}>
            {product.name}
            {!product.is_active && <span className="ml-2 text-[13px] text-cream/40">(hidden)</span>}
          </span>
          <label className="flex items-center gap-2 text-[13px] text-cream/60">
            <span className="sr-only">Move {product.name} to</span>
            <select
              value=""
              disabled={busyId === product.id}
              onChange={(event) => void move(product.id, event.target.value)}
              className="rounded-full border border-gold/20 bg-ink px-4 py-2 text-base text-cream focus:border-gold"
            >
              <option value="">{busyId === product.id ? "Moving..." : "Move to..."}</option>
              {categories
                .filter((other) => other.id !== category.id)
                .map((other) => (
                  <option key={other.id} value={other.id}>
                    {other.name}
                    {other.is_active ? "" : " (hidden)"}
                  </option>
                ))}
            </select>
          </label>
        </li>
      ))}
    </ul>
  );
}
