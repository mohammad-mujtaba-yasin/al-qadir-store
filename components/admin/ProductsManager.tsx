// Safe to restyle. Loads every product from /api/admin/products and reloads after each change.
// Filter by category on the phone; Up/Down saves explicit sort_order numbers (10, 20, 30...).

"use client";

import { useCallback, useEffect, useState } from "react";
import ProductForm from "@/components/admin/ProductForm";
import ProductItem from "@/components/admin/ProductItem";
import { Button, FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import type { AdminProductRow, CategoryOption } from "@/lib/admin-products";

type Data = { products: AdminProductRow[]; categories: CategoryOption[] };

export default function ProductsManager() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  // Success line after every save, upload, show/hide or delete (the API already refreshed the shop pages).
  const [notice, setNotice] = useState("");
  const [adding, setAdding] = useState(false);
  const [moving, setMoving] = useState(false);
  const [filter, setFilter] = useState("");

  const load = useCallback(async () => {
    const result = await adminRequest<Data>("/api/admin/products");
    if (!result.ok) return setNotice(""), setError(result.error);
    setError("");
    setData({ products: result.products, categories: result.categories });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const done = (message: string) => {
    setError("");
    setNotice(message);
    void load();
  };

  const all = data?.products ?? [];
  const shown = filter ? all.filter((p) => p.category_id === filter) : all;

  /** Swap with the visible neighbour, then renumber the whole list so ties never block a move. */
  async function move(product: AdminProductRow, direction: -1 | 1) {
    const neighbour = shown[shown.indexOf(product) + direction];
    if (moving || !data || !neighbour) return;
    const list = [...all];
    const a = list.indexOf(product);
    const b = list.indexOf(neighbour);
    [list[a], list[b]] = [list[b], list[a]];
    setMoving(true);
    setData({ ...data, products: list });
    const changed = list.map((p, i) => ({ p, order: (i + 1) * 10 })).filter(({ p, order }) => p.sort_order !== order);
    const results = await Promise.all(
      changed.map(({ p, order }) => adminRequest(`/api/admin/products/${p.id}`, "PATCH", { sort_order: order })),
    );
    await load();
    const failed = results.find((result) => !result.ok);
    if (failed && !failed.ok) {
      setNotice("");
      setError(failed.error);
    }
    setMoving(false);
  }

  const nextSortOrder = Math.max(0, ...all.map((p) => p.sort_order)) + 10;

  return (
    <div className="mt-10 space-y-6">
      <FormNote tone="error">{error}</FormNote>
      <FormNote tone="info">{notice}</FormNote>

      {adding && data ? (
        <div className="rounded-2xl border border-gold/20 bg-card p-5 md:p-8">
          <h2 className="font-serif text-xl font-semibold text-cream">New product</h2>
          <div className="mt-6">
            <ProductForm
              categories={data.categories}
              nextSortOrder={nextSortOrder}
              onSaved={() => (setAdding(false), done("Saved. The shop is updated."))}
              onCancel={() => setAdding(false)}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Button type="button" onClick={() => (setNotice(""), setAdding(true))} disabled={!data}>
            Add product
          </Button>
          <label className="flex items-center gap-3 text-[13px] text-cream/60">
            Show
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-full border border-gold/20 bg-ink px-4 py-2 text-base text-cream focus:border-gold"
            >
              <option value="">All categories</option>
              {data?.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {data === null ? (
        <p className="text-cream/60">Loading products</p>
      ) : (
        <ul className="grid gap-6 lg:grid-cols-2">
          {shown.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductItem
                product={product}
                categories={data.categories}
                onMove={(direction) => void move(product, direction)}
                onChanged={() => done("Saved. The shop is updated.")}
                onError={(message) => (setNotice(""), setError(message))}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
