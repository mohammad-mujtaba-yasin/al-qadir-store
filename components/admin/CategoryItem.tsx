// Safe to restyle. One category card: show/hide, move up/down, photo upload, edit, delete, products.

"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import BottleMark from "@/components/BottleMark";
import CategoryForm from "@/components/admin/CategoryForm";
import ProductMover from "@/components/admin/ProductMover";
import type { AdminCategory } from "@/lib/admin-categories";
import { adminRequest } from "@/lib/admin-fetch";

type Props = {
  category: AdminCategory;
  categories: AdminCategory[];
  onMove: (direction: -1 | 1) => void;
  onChanged: () => void;
  onError: (message: string) => void;
};

const small = "inline-flex min-h-11 items-center text-[13px] uppercase leading-5 tracking-[0.14em]";
const action = `${small} text-gold hover:text-goldlight disabled:text-cream/30`;

export default function CategoryItem({ category, categories, onMove, onChanged, onError }: Props) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  async function run(task: Promise<{ ok: boolean; error?: string }>) {
    setBusy(true);
    const result = await task;
    setBusy(false);
    if (!result.ok) return onError(result.error ?? "Something went wrong.");
    onChanged();
  }

  const toggle = () => run(adminRequest(`/api/admin/categories/${category.id}`, "PATCH", { is_active: !category.is_active }));
  const remove = () => {
    if (window.confirm(`Delete ${category.name}? This cannot be undone.`)) {
      void run(adminRequest(`/api/admin/categories/${category.id}`, "DELETE"));
    }
  };
  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return onError("Image must be under 2 MB.");
    const form = new FormData();
    form.append("file", file);
    void run(adminRequest(`/api/admin/categories/${category.id}/image`, "POST", form));
  };

  return (
    <article className={`rounded-2xl border bg-card p-5 md:p-8 ${category.is_active ? "border-gold/20" : "border-gold/10 opacity-70"}`}>
      <div className="flex gap-4">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl border border-gold/10 bg-ink">
          {category.image_url ? (
            <Image src={category.image_url} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <BottleMark className="h-full w-full p-3 text-gold/60" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`${small} ${category.is_active ? "text-gold" : "text-cream/40"}`}>
            {category.is_active ? "Live" : "Hidden"} | #{category.sort_order}
          </p>
          <h2 className="mt-1 break-words font-serif text-xl font-semibold leading-7 text-cream">{category.name}</h2>
          <p className="break-all text-[13px] leading-5 text-cream/50">
            /shop/{category.slug} | {[category.size_label, category.badge].filter(Boolean).join(" | ") || "No size yet"}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-gold/20 pt-4">
        <button type="button" className={action} disabled={busy} onClick={() => void toggle()}>
          {category.is_active ? "Hide" : "Show"}
        </button>
        <button type="button" className={action} disabled={busy} onClick={() => onMove(-1)} aria-label="Move up">
          Up
        </button>
        <button type="button" className={action} disabled={busy} onClick={() => onMove(1)} aria-label="Move down">
          Down
        </button>
        <label className={`${action} cursor-pointer`}>
          {busy ? "Saving" : "Photo"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={busy} onChange={upload} />
        </label>
        <button type="button" className={action} onClick={() => setEditing(!editing)}>
          {editing ? "Close" : "Edit"}
        </button>
        <button
          type="button"
          className={`${small} text-cream/50 hover:text-cream disabled:text-cream/20`}
          disabled={busy || category.products.length > 0}
          title={category.products.length > 0 ? "Move its products first" : undefined}
          onClick={remove}
        >
          Delete
        </button>
      </div>
      {category.products.length > 0 && (
        <p className="mt-2 text-[13px] leading-5 text-cream/60">
          To delete it, first move its {category.products.length} {category.products.length === 1 ? "product" : "products"} to another category.
        </p>
      )}

      {editing && (
        <div className="mt-6 border-t border-gold/20 pt-6">
          <CategoryForm category={category} onSaved={() => (setEditing(false), onChanged())} onCancel={() => setEditing(false)} />
        </div>
      )}

      <details className="mt-5">
        <summary className={`${small} cursor-pointer text-cream/70 hover:text-gold`}>
          Products ({category.products.length})
        </summary>
        <div className="mt-4">
          <ProductMover category={category} categories={categories} onChanged={onChanged} onError={onError} />
        </div>
      </details>
    </article>
  );
}
