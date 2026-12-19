// Safe to restyle. CMS pages (About and any others): title, intro and the text blocks, plus show/hide.
// GET /api/admin/pages and PATCH /api/admin/pages/:slug (403 otherwise). Saving refreshes the public page.

"use client";

import { useEffect, useState } from "react";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import type { AdminPage } from "@/lib/admin-settings";

const area = "mt-2 w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream focus:border-gold focus:outline-none";

function PageCard({ page, onSaved }: { page: AdminPage; onSaved: () => void }) {
  const [draft, setDraft] = useState(page);
  const [note, setNote] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [pending, setPending] = useState(false);
  const setSection = (i: number, field: "heading" | "body", value: string) =>
    setDraft((d) => ({ ...d, sections: d.sections.map((s, n) => (n === i ? { ...s, [field]: value } : s)) }));

  async function save() {
    setPending(true);
    const r = await adminRequest(`/api/admin/pages/${draft.slug}`, "PATCH", {
      title: draft.title,
      content: draft.content ?? "",
      sections: draft.sections,
      is_active: draft.is_active,
    });
    setPending(false);
    setNote(r.ok ? { tone: "info", text: "Saved and published." } : { tone: "error", text: r.error });
    if (r.ok) onSaved();
  }

  return (
    <article className="rounded-2xl border border-gold/20 bg-card p-5 md:p-8">
      <p className="text-[13px] uppercase tracking-[0.14em] text-gold">/{draft.slug}</p>
      <div className="mt-4 grid gap-5">
        <Field label="Title" name="title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <label className="block">
          <span className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Intro</span>
          <textarea rows={2} value={draft.content ?? ""} onChange={(e) => setDraft({ ...draft, content: e.target.value })} className={area} />
        </label>
        {draft.sections.map((section, i) => (
          <div key={section.key} className="border-t border-gold/20 pt-5">
            <Field label={`Block ${i + 1} heading`} name={`h-${section.key}`} value={section.heading} onChange={(e) => setSection(i, "heading", e.target.value)} />
            <textarea rows={4} value={section.body} onChange={(e) => setSection(i, "body", e.target.value)} className={area} aria-label={`Block ${i + 1} text`} />
          </div>
        ))}
        <label className="flex items-center gap-3 text-cream/80">
          <input type="checkbox" checked={draft.is_active} onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })} className="h-5 w-5 accent-gold" />
          Show on the website
        </label>
        <FormNote tone={note?.tone ?? "info"}>{note?.text}</FormNote>
        <Button type="button" pending={pending} onClick={() => void save()}>
          Save page
        </Button>
      </div>
    </article>
  );
}

export default function PagesEditor() {
  const [pages, setPages] = useState<AdminPage[] | null>(null);
  const [error, setError] = useState("");
  const load = () =>
    void adminRequest<{ pages: AdminPage[] }>("/api/admin/pages").then((r) => (r.ok ? setPages(r.pages) : setError(r.error)));
  useEffect(load, []);

  if (error) return <FormNote tone="error">{error}</FormNote>;
  if (!pages) return <p className="mt-10 text-cream/60">Loading pages</p>;
  return (
    <div className="mt-10 space-y-6">
      {pages.map((page) => (
        <PageCard key={page.slug} page={page} onSaved={load} />
      ))}
    </div>
  );
}
