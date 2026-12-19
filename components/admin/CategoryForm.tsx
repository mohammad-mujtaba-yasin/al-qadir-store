// Safe to restyle. Add/edit form for one category. Rules come from categoryInputSchema (shared with the API).

"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { categoryInputSchema, type AdminCategory } from "@/lib/admin-categories";
import { adminRequest } from "@/lib/admin-fetch";
import { fieldErrors } from "@/lib/form-state";

type Props = { category?: AdminCategory; nextSortOrder?: number; onSaved: () => void; onCancel?: () => void };

export default function CategoryForm({ category, nextSortOrder = 0, onSaved, onCancel }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    // Editing never sends sort_order: Up/Down owns the order, so an open form cannot undo a move.
    const schema = category ? categoryInputSchema.omit({ sort_order: true }) : categoryInputSchema;
    const parsed = schema.safeParse({
      ...Object.fromEntries(form),
      is_active: form.get("is_active") === "on",
    });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setPending(true);
    const url = category ? `/api/admin/categories/${category.id}` : "/api/admin/categories";
    const result = await adminRequest(url, category ? "PATCH" : "POST", parsed.data);
    setPending(false);
    if (!result.ok) return setError(result.error);
    setError("");
    onSaved();
  }

  const value = (key: keyof AdminCategory) => {
    const raw = category?.[key];
    return raw === null || raw === undefined ? "" : String(raw);
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 md:grid-cols-2">
      <Field label="Name" name="name" defaultValue={value("name")} error={errors.name} />
      <Field label="Slug (web address)" name="slug" defaultValue={value("slug")} error={errors.slug} placeholder="gift-sets" />
      <Field label="Size label" name="size_label" defaultValue={value("size_label")} error={errors.size_label} placeholder="12ml" />
      <Field label="Badge" name="badge" defaultValue={value("badge")} error={errors.badge} placeholder="ALCOHOL-FREE" />
      <Field
        label="Packed weight (kg)"
        name="weight_kg"
        inputMode="decimal"
        defaultValue={value("weight_kg") || "0.2"}
        error={errors.weight_kg}
      />
      <Field label="Box LxBxH cm" name="box" defaultValue={value("box")} error={errors.box} placeholder="12x10x8" />
      {!category && (
        <Field
          label="Sort order (small first)"
          name="sort_order"
          inputMode="numeric"
          defaultValue={String(nextSortOrder)}
          error={errors.sort_order}
        />
      )}
      <Field label="Short description" name="description" defaultValue={value("description")} error={errors.description} />
      <label className="flex items-center gap-3 text-cream/80 md:col-span-2">
        <input type="checkbox" name="is_active" defaultChecked={category?.is_active ?? true} className="h-5 w-5 accent-gold" />
        Show on the website
      </label>
      <div className="md:col-span-2">
        <FormNote tone="error">{error}</FormNote>
      </div>
      <div className="flex flex-wrap gap-3 md:col-span-2">
        <Button type="submit" pending={pending}>
          {category ? "Save changes" : "Add category"}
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
