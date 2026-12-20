// Safe to restyle. Loads every category from /api/admin/categories and reloads after each change.
// Reorder = Up/Down, saved as explicit sort_order numbers (10, 20, 30...).

"use client";

import { useCallback, useEffect, useState } from "react";
import CategoryForm from "@/components/admin/CategoryForm";
import CategoryItem from "@/components/admin/CategoryItem";
import { Button, FormNote } from "@/components/ui/Form";
import type { AdminCategory } from "@/lib/admin-categories";
import { adminRequest } from "@/lib/admin-fetch";

export default function CategoriesManager() {
  const [categories, setCategories] = useState<AdminCategory[] | null>(null);
  const [error, setError] = useState("");
  // Success line after every save, upload, show/hide or delete (the API already refreshed the shop pages).
  const [notice, setNotice] = useState("");
  const [adding, setAdding] = useState(false);
  const [moving, setMoving] = useState(false);

  const load = useCallback(async () => {
    const result = await adminRequest<{ categories: AdminCategory[] }>("/api/admin/categories");
    if (!result.ok) return setNotice(""), setError(result.error);
    setError("");
    setCategories(result.categories);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const done = (message: string) => {
    setError("");
    setNotice(message);
    void load();
  };

  /** Swap with the neighbour, then renumber everything 10, 20, 30... so ties can never block a move. */
  async function move(index: number, direction: -1 | 1) {
    const list = [...(categories ?? [])];
    if (moving || !list[index] || !list[index + direction]) return;
    [list[index], list[index + direction]] = [list[index + direction], list[index]];
    setMoving(true);
    setCategories(list);
    const changed = list.map((c, i) => ({ c, order: (i + 1) * 10 })).filter(({ c, order }) => c.sort_order !== order);
    const results = await Promise.all(
      changed.map(({ c, order }) => adminRequest(`/api/admin/categories/${c.id}`, "PATCH", { sort_order: order })),
    );
    const failed = results.find((result) => !result.ok);
    await load();
    if (failed && !failed.ok) {
      setNotice("");
      setError(failed.error);
    }
    setMoving(false);
  }

  const nextSortOrder = Math.max(0, ...(categories ?? []).map((c) => c.sort_order)) + 10;

  return (
    <div className="mt-10 space-y-6">
      <FormNote tone="error">{error}</FormNote>
      <FormNote tone="info">{notice}</FormNote>

      {adding ? (
        <div className="rounded-2xl border border-gold/20 bg-card p-5 md:p-8">
          <h2 className="font-serif text-xl font-semibold text-cream">New category</h2>
          <div className="mt-6">
            <CategoryForm
              nextSortOrder={nextSortOrder}
              onSaved={() => (setAdding(false), done("Saved. The shop is updated."))}
              onCancel={() => setAdding(false)}
            />
          </div>
        </div>
      ) : (
        <Button type="button" onClick={() => (setNotice(""), setAdding(true))}>
          Add category
        </Button>
      )}

      {categories === null ? (
        <p className="text-cream/60">Loading categories</p>
      ) : (
        <ul className="grid gap-6 lg:grid-cols-2">
          {categories.map((category, index) => (
            <li key={category.id} className="min-w-0">
              <CategoryItem
                category={category}
                categories={categories}
                onMove={(direction) => void move(index, direction)}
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
