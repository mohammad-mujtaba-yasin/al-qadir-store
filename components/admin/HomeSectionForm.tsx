// Safe to restyle. Edit form for one homepage section: texts, button link, image link and the section's
// settings (payload) as JSON. The API checks settings against the rules for the section's type.

"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import { sectionPatchSchema, type AdminSection } from "@/lib/admin-homepage";
import { fieldErrors } from "@/lib/form-state";

type Props = { section: AdminSection; onSaved: () => void; onCancel: () => void };

const HINTS: Record<string, string> = {
  hero: '{"featured_slug": "rooh-al-arab", "cta_label": "Shop Attar"}',
  product_rail: '{"filter": "is_bestseller", "limit": 4}  (or is_new_arrival / is_featured)',
  collections: '{"category_slugs": ["attar", "bakhoor"]}  (empty = all active categories)',
  category_grid: '{}  (shows every active category)',
  banners: '{"items": [{"image_url": "...", "title": "...", "link_url": "/shop"}]}  (use Add photo to upload)',
};

export default function HomeSectionForm({ section, onSaved, onCancel }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    let payload: unknown;
    try {
      payload = JSON.parse(String(form.get("payload") || "{}"));
    } catch {
      return setErrors({ payload: "Settings must be valid JSON, like {\"limit\": 4}" });
    }
    const imageUrl = String(form.get("image_url") ?? "").trim();
    const parsed = sectionPatchSchema.safeParse({
      title: form.get("title"),
      subtitle: form.get("subtitle"),
      link_url: String(form.get("link_url") ?? "").trim(),
      image_url: imageUrl || null,
      payload,
    });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setPending(true);
    const result = await adminRequest(`/api/admin/homepage/${section.key}`, "PATCH", parsed.data);
    setPending(false);
    if (!result.ok) return setError(result.error);
    setError("");
    onSaved();
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 md:grid-cols-2">
      <Field label="Title" name="title" defaultValue={section.title ?? ""} error={errors.title} />
      <Field label="Subtitle" name="subtitle" defaultValue={section.subtitle ?? ""} error={errors.subtitle} />
      <Field label="Button link" name="link_url" defaultValue={section.link_url ?? ""} error={errors.link_url} placeholder="/shop" />
      <Field label="Image link" name="image_url" defaultValue={section.image_url ?? ""} error={errors.image_url} placeholder="Use Add photo, or paste https://" />
      <label className="block md:col-span-2">
        <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Settings (JSON)</span>
        <textarea
          name="payload"
          rows={4}
          spellCheck={false}
          defaultValue={JSON.stringify(section.payload, null, 2)}
          className="mt-2 w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 font-mono text-[13px] text-cream focus:border-gold focus:outline-none"
        />
        <span className="mt-2 block break-words text-[13px] leading-5 text-cream/50">Example: {HINTS[section.type] ?? "{}"}</span>
        {errors.payload && <span className="mt-2 block text-[13px] text-goldlight">{errors.payload}</span>}
      </label>
      <div className="md:col-span-2">
        <FormNote tone="error">{error}</FormNote>
      </div>
      <div className="flex flex-wrap gap-3 md:col-span-2">
        <Button type="submit" pending={pending}>
          Save section
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
