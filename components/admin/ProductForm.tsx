// Safe to restyle. Add/edit form for one product. Rules come from productInputSchema (shared with the API).
// Editing never sends sort_order (Up/Down owns it) or photos (the Photos panel owns them).

"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import { productInputSchema, type AdminProductRow, type CategoryOption } from "@/lib/admin-products";
import { fieldErrors } from "@/lib/form-state";

type Props = {
  product?: AdminProductRow;
  categories: CategoryOption[];
  nextSortOrder?: number;
  onSaved: () => void;
  onCancel?: () => void;
};

const FLAGS = [
  ["is_active", "Show on the website"],
  ["is_featured", "Featured"],
  ["is_bestseller", "Bestseller"],
  ["is_new_arrival", "New arrival"],
] as const;

export default function ProductForm({ product, categories, nextSortOrder = 10, onSaved, onCancel }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const flags = Object.fromEntries(FLAGS.map(([key]) => [key, form.get(key) === "on"]));
    const parsed = productInputSchema.safeParse({
      ...Object.fromEntries(form),
      ...flags,
      sort_order: product?.sort_order ?? form.get("sort_order"),
    });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setPending(true);
    const { sort_order, ...edit } = parsed.data;
    const result = product
      ? await adminRequest(`/api/admin/products/${product.id}`, "PATCH", edit)
      : await adminRequest("/api/admin/products", "POST", { ...edit, sort_order });
    setPending(false);
    if (!result.ok) return setError(result.error);
    setError("");
    onSaved();
  }

  const text = (value: string | number | null | undefined) => (value === null || value === undefined ? "" : String(value));

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 md:grid-cols-2">
      <Field label="Name" name="name" defaultValue={text(product?.name)} error={errors.name} />
      <Field label="Slug (web address)" name="slug" defaultValue={text(product?.slug)} error={errors.slug} />
      <label className="block">
        <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Category</span>
        <select
          name="category_id"
          defaultValue={product?.category_id ?? categories[0]?.id}
          className="mt-2 w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream focus:border-gold"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.is_active ? "" : " (hidden)"}
            </option>
          ))}
        </select>
        {errors.category_id && <span className="mt-2 block text-[13px] text-goldlight">{errors.category_id}</span>}
      </label>
      <Field label="Scent family" name="family" defaultValue={text(product?.family)} error={errors.family} placeholder="Oud" />
      <Field label="Selling price, after discount (INR)" name="price" inputMode="numeric" defaultValue={text(product?.price)} error={errors.price} />
      <Field label="MRP, before discount (INR)" name="mrp" inputMode="numeric" defaultValue={text(product?.mrp)} error={errors.mrp} />
      <Field label="Stock" name="stock_qty" inputMode="numeric" defaultValue={text(product?.stock_qty ?? 100)} error={errors.stock_qty} />
      {!product && (
        <Field label="Sort order" name="sort_order" inputMode="numeric" defaultValue={String(nextSortOrder)} error={errors.sort_order} />
      )}
      <Field
        label="Notes, comma separated"
        name="scent_notes"
        defaultValue={product?.scent_notes.join(", ") ?? ""}
        error={errors.scent_notes}
        placeholder="Rose, Oud, Amber"
        className="md:col-span-2"
      />
      <Field label="Short line" name="short_description" defaultValue={text(product?.short_description)} error={errors.short_description} className="md:col-span-2" />
      <label className="block md:col-span-2">
        <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Description</span>
        <textarea
          name="description"
          rows={4}
          defaultValue={text(product?.description)}
          className="mt-2 w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream focus:border-gold focus:outline-none"
        />
        {errors.description && <span className="mt-2 block text-[13px] leading-5 text-goldlight">{errors.description}</span>}
      </label>
      <div className="flex flex-wrap gap-x-6 gap-y-3 md:col-span-2">
        {FLAGS.map(([key, label]) => (
          <label key={key} className="flex items-center gap-3 text-cream/80">
            <input type="checkbox" name={key} defaultChecked={product ? product[key] : key === "is_active"} className="h-5 w-5 accent-gold" />
            {label}
          </label>
        ))}
      </div>
      <div className="md:col-span-2">
        <FormNote tone="error">{error}</FormNote>
      </div>
      <div className="flex flex-wrap gap-3 md:col-span-2">
        <Button type="submit" pending={pending}>
          {product ? "Save changes" : "Add product"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
