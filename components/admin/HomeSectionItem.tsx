// Safe to restyle. One homepage section card: show/hide, Up/Down, photo upload, edit.

"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import HomeSectionForm from "@/components/admin/HomeSectionForm";
import { adminRequest } from "@/lib/admin-fetch";
import type { AdminSection } from "@/lib/admin-homepage";

type Props = {
  section: AdminSection;
  onMove: (direction: -1 | 1) => void;
  onChanged: () => void;
  onError: (message: string) => void;
};

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const action = `${small} text-gold hover:text-goldlight disabled:text-cream/30`;

export default function HomeSectionItem({ section, onMove, onChanged, onError }: Props) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const banners = Array.isArray(section.payload.items) ? section.payload.items.length : 0;

  async function run(task: Promise<{ ok: boolean; error?: string }>) {
    setBusy(true);
    const result = await task;
    setBusy(false);
    if (!result.ok) return onError(result.error ?? "Something went wrong.");
    onChanged();
  }

  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return onError("Image must be under 2 MB.");
    const form = new FormData();
    form.append("file", file);
    void run(adminRequest(`/api/admin/homepage/${section.key}/image`, "POST", form));
  };

  return (
    <article className={`rounded-2xl border bg-card p-5 md:p-8 ${section.is_active ? "border-gold/20" : "border-gold/10 opacity-70"}`}>
      <div className="flex gap-4">
        {section.image_url && (
          <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-2xl border border-gold/10 bg-ink">
            <Image src={section.image_url} alt="" fill sizes="96px" className="object-cover" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className={`${small} ${section.is_active ? "text-gold" : "text-cream/40"}`}>
            {section.is_active ? "Live" : "Hidden"} | {section.type} | #{section.sort_order}
          </p>
          <h2 className="mt-1 break-words font-serif text-xl font-semibold leading-7 text-cream">
            {section.title || section.key}
          </h2>
          {section.subtitle && <p className="break-words text-[13px] leading-5 text-cream/60">{section.subtitle}</p>}
          {section.type === "banners" && <p className="text-[13px] leading-5 text-cream/50">{banners} of 6 banners</p>}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-gold/20 pt-4">
        <button
          type="button"
          className={action}
          disabled={busy}
          onClick={() => void run(adminRequest(`/api/admin/homepage/${section.key}`, "PATCH", { is_active: !section.is_active }))}
        >
          {section.is_active ? "Hide" : "Show"}
        </button>
        <button type="button" className={action} disabled={busy} onClick={() => onMove(-1)} aria-label="Move up">
          Up
        </button>
        <button type="button" className={action} disabled={busy} onClick={() => onMove(1)} aria-label="Move down">
          Down
        </button>
        <label className={`${action} cursor-pointer`}>
          {busy ? "Saving" : section.type === "banners" ? "Add banner" : "Add photo"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={busy} onChange={upload} />
        </label>
        <button type="button" className={action} onClick={() => setEditing(!editing)}>
          {editing ? "Close" : "Edit"}
        </button>
      </div>

      {editing && (
        <div className="mt-6 border-t border-gold/20 pt-6">
          <HomeSectionForm section={section} onSaved={() => (setEditing(false), onChanged())} onCancel={() => setEditing(false)} />
        </div>
      )}
    </article>
  );
}
