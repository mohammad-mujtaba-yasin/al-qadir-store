// Safe to restyle. One product card: hide/show, Up/Down, quick stock, flags, edit, photos, delete.

"use client";

import Image from "next/image";
import { useState } from "react";
import BottleMark from "@/components/BottleMark";
import ProductForm from "@/components/admin/ProductForm";
import ProductPhotos from "@/components/admin/ProductPhotos";
import { formatINR } from "@/lib/catalog";
import { adminRequest } from "@/lib/admin-fetch";
import type { AdminProductRow, CategoryOption } from "@/lib/admin-products";

type Props = {
  product: AdminProductRow;
  categories: CategoryOption[];
  onMove: (direction: -1 | 1) => void;
  onChanged: () => void;
  onError: (message: string) => void;
};

const small = "inline-flex min-h-11 items-center text-[13px] uppercase leading-5 tracking-[0.14em]";
const action = `${small} text-gold hover:text-goldlight disabled:text-cream/30`;
const FLAGS = [
  ["is_featured", "Featured"],
  ["is_bestseller", "Bestseller"],
  ["is_new_arrival", "New"],
] as const;

export default function ProductItem({ product, categories, onMove, onChanged, onError }: Props) {
  const [panel, setPanel] = useState<"edit" | "photos" | null>(null);
  const [busy, setBusy] = useState(false);
  const category = categories.find((c) => c.id === product.category_id);

  async function patch(body: object) {
    setBusy(true);
    const result = await adminRequest(`/api/admin/products/${product.id}`, "PATCH", body);
    setBusy(false);
    if (!result.ok) return onError(result.error);
    onChanged();
  }
  async function remove() {
    if (!window.confirm(`Delete ${product.name}? Its photos and reviews go too. Hide keeps them.`)) return;
    setBusy(true);
    const result = await adminRequest(`/api/admin/products/${product.id}`, "DELETE");
    setBusy(false);
    if (!result.ok) return onError(result.error);
    onChanged();
  }
  const toggle = (key: string) => () => setPanel((open) => (open === key ? null : (key as "edit" | "photos")));

  return (
    <article className={`rounded-2xl border bg-card p-5 md:p-8 ${product.is_active ? "border-gold/20" : "border-gold/10 opacity-70"}`}>
      <div className="flex gap-4">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl border border-gold/10 bg-ink">
          {product.images[0] ? (
            <Image src={product.images[0]} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <BottleMark className="h-full w-full p-3 text-gold/60" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`${small} ${product.is_active ? "text-gold" : "text-cream/40"}`}>
            {product.is_active ? "Live" : "Hidden"} | {category?.name ?? "No category"} | #{product.sort_order}
          </p>
          <h2 className="mt-1 break-words font-serif text-xl font-semibold leading-7 text-cream">{product.name}</h2>
          <p className="text-[13px] leading-5 text-cream/60">
            {formatINR(product.price)} <s className="text-cream/40">{formatINR(product.mrp)}</s> | Stock {product.stock_qty}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {FLAGS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            disabled={busy}
            aria-pressed={product[key]}
            onClick={() => void patch({ [key]: !product[key] })}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[13px] ${product[key] ? "border-gold bg-gold text-ink" : "border-gold/30 text-cream/70"}`}
          >
            {label}
          </button>
        ))}
        <label className="flex items-center gap-2 text-[13px] text-cream/60">
          Stock
          <input
            type="number"
            min={0}
            defaultValue={product.stock_qty}
            key={product.stock_qty}
            disabled={busy}
            onBlur={(e) => e.target.value !== String(product.stock_qty) && void patch({ stock_qty: e.target.value })}
            title="Saves when you leave the box"
            className="min-h-11 w-20 rounded-full border border-gold/20 bg-ink px-3 text-base text-cream focus:border-gold"
          />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 border-t border-gold/20 pt-4">
        <button type="button" className={action} disabled={busy} onClick={() => void patch({ is_active: !product.is_active })}>
          {product.is_active ? "Hide" : "Show"}
        </button>
        <button type="button" className={action} disabled={busy} onClick={() => onMove(-1)} aria-label="Move up">Up</button>
        <button type="button" className={action} disabled={busy} onClick={() => onMove(1)} aria-label="Move down">Down</button>
        <button type="button" className={action} onClick={toggle("photos")}>Photos ({product.images.length})</button>
        <button type="button" className={action} onClick={toggle("edit")}>{panel === "edit" ? "Close" : "Edit"}</button>
        <button type="button" className={`${small} text-cream/50 hover:text-cream`} disabled={busy} onClick={() => void remove()}>
          Delete
        </button>
      </div>

      {panel && (
        <div className="mt-6 border-t border-gold/20 pt-6">
          {panel === "edit" ? (
            <ProductForm product={product} categories={categories} onSaved={() => (setPanel(null), onChanged())} onCancel={() => setPanel(null)} />
          ) : (
            <ProductPhotos productId={product.id} images={product.images} onChanged={onChanged} onError={onError} />
          )}
        </div>
      )}
    </article>
  );
}
