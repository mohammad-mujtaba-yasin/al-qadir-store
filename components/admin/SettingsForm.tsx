// Safe to restyle. Store settings (fees, support phone, WhatsApp message, pickup). Each value is checked by
// its own rule (lib/admin-settings.ts) here and again by PATCH /api/admin/settings. Saving refreshes the site.

"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import { SETTING_KEYS, settingsPatchSchema, type SettingKey } from "@/lib/admin-settings";
import { fieldErrors } from "@/lib/form-state";

const LABELS: Record<SettingKey, string> = {
  support_phone: "Support phone (call)",
  whatsapp_number: "WhatsApp number (support only)",
  whatsapp_prefill: "WhatsApp opening message (support only, no prices)",
  free_shipping_threshold: "Free shipping from (INR)",
  shipping_fee: "Shipping fee (INR)",
  cod_fee: "Cash on delivery fee (INR)",
  pickup_pincode: "Pickup pincode",
  pickup_id: "Shiprocket pickup name",
  channel: "Sales channel name",
};

export default function SettingsForm() {
  const [values, setValues] = useState<Record<string, string> | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void adminRequest<{ settings: Record<string, string> }>("/api/admin/settings").then((r) =>
      r.ok ? setValues(r.settings) : setNote({ tone: "error", text: r.error }),
    );
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setNote(null);
    const parsed = settingsPatchSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setPending(true);
    const r = await adminRequest("/api/admin/settings", "PATCH", parsed.data);
    setPending(false);
    setNote(r.ok ? { tone: "info", text: "Saved. The site shows the new values now." } : { tone: "error", text: r.error });
  }

  if (!values) return <FormNote tone={note?.tone ?? "info"}>{note?.text ?? "Loading settings"}</FormNote>;
  return (
    <form onSubmit={submit} noValidate className="mt-10 grid gap-5 rounded-2xl border border-gold/20 bg-card p-5 md:grid-cols-2 md:p-8">
      {SETTING_KEYS.map((key) => (
        <Field
          key={key}
          label={LABELS[key]}
          name={key}
          defaultValue={values[key] ?? ""}
          error={errors[key]}
          inputMode={/fee|threshold|phone|number|pincode/.test(key) ? "numeric" : undefined}
          className={key === "whatsapp_prefill" ? "md:col-span-2" : undefined}
        />
      ))}
      <div className="md:col-span-2">
        <FormNote tone={note?.tone ?? "info"}>{note?.text}</FormNote>
      </div>
      <div className="md:col-span-2">
        <Button type="submit" pending={pending}>
          Save settings
        </Button>
      </div>
    </form>
  );
}
