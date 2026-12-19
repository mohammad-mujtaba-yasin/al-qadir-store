// Safe to restyle. Add/edit form for one coupon. Rules come from lib/admin-coupons.ts (shared with the API).
// The code cannot be changed after creation; dates are this browser's local time.

"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { couponInputSchema, couponPatchSchema, type AdminCoupon } from "@/lib/admin-coupons";
import { adminRequest } from "@/lib/admin-fetch";
import { fieldErrors } from "@/lib/form-state";

type Props = { coupon?: AdminCoupon; onSaved: () => void; onCancel: () => void };

/** ISO -> value for <input type="datetime-local"> in local time. */
const local = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export default function CouponForm({ coupon, onSaved, onCancel }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const values = { ...form, is_active: form.is_active === "on" };
    const parsed = coupon ? couponPatchSchema.safeParse(values) : couponInputSchema.safeParse(values);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setPending(true);
    const result = coupon
      ? await adminRequest(`/api/admin/coupons/${encodeURIComponent(coupon.code)}`, "PATCH", parsed.data)
      : await adminRequest("/api/admin/coupons", "POST", parsed.data);
    setPending(false);
    if (!result.ok) return setError(result.error);
    setError("");
    onSaved();
  }

  const text = (v: number | string | null | undefined) => (v === null || v === undefined ? "" : String(v));

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 md:grid-cols-2">
      {!coupon && <Field label="Code" name="code" placeholder="FESTIVE15" error={errors.code} className="md:col-span-2" />}
      <label className="block">
        <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Type</span>
        <select
          name="discount_type"
          defaultValue={coupon?.discount_type ?? "percent"}
          className="mt-2 w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream focus:border-gold"
        >
          <option value="percent">Percent off</option>
          <option value="flat">Rupees off</option>
        </select>
      </label>
      <Field label="Discount" name="discount_value" inputMode="numeric" defaultValue={text(coupon?.discount_value)} error={errors.discount_value} />
      <Field label="Minimum order (INR)" name="min_order" inputMode="numeric" defaultValue={text(coupon?.min_order ?? 0)} error={errors.min_order} />
      <Field label="Max discount (INR, optional)" name="max_discount" inputMode="numeric" defaultValue={text(coupon?.max_discount)} error={errors.max_discount} />
      <Field label="Usage limit (optional)" name="usage_limit" inputMode="numeric" defaultValue={text(coupon?.usage_limit)} error={errors.usage_limit} />
      <Field label="Starts (optional)" name="starts_at" type="datetime-local" defaultValue={local(coupon?.starts_at ?? null)} error={errors.starts_at} />
      <Field label="Ends (optional)" name="ends_at" type="datetime-local" defaultValue={local(coupon?.ends_at ?? null)} error={errors.ends_at} />
      <label className="flex items-center gap-3 text-cream/80 md:col-span-2">
        <input type="checkbox" name="is_active" defaultChecked={coupon?.is_active ?? false} className="h-5 w-5 accent-gold" />
        Active (customers can use it)
      </label>
      <div className="md:col-span-2">
        <FormNote tone="error">{error}</FormNote>
      </div>
      <div className="flex flex-wrap gap-3 md:col-span-2">
        <Button type="submit" pending={pending}>
          {coupon ? "Save coupon" : "Add coupon"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
