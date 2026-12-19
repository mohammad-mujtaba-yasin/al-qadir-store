// Safe to restyle: classes and markup. Review one product from an order: stars, title, comment and an
// optional photo, sent to POST /api/reviews. It is saved for approval and shows on the site only after that.

"use client";

import { useState, type FormEvent } from "react";
import { Button, FormNote } from "@/components/ui/Form";

type Props = { productId: string; name: string };

export default function ReviewForm({ productId, name }: Props) {
  const [rating, setRating] = useState(5);
  const [note, setNote] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    form.set("product_id", productId);
    form.set("rating", String(rating));
    const file = form.get("file");
    if (file instanceof File && file.size > 2 * 1024 * 1024) return setNote({ tone: "error", text: "Photo must be under 2 MB." });
    setPending(true);
    try {
      const res = await fetch("/api/reviews", { method: "POST", body: form });
      const body = (await res.json()) as { ok: boolean; message?: string; error?: string };
      if (!body.ok) throw new Error(body.error ?? "Could not save the review.");
      setNote({ tone: "info", text: body.message ?? "Thank you." });
      setDone(true);
    } catch (err) {
      setNote({ tone: "error", text: err instanceof Error ? err.message : "Could not save the review." });
    } finally {
      setPending(false);
    }
  }

  if (done) return <FormNote tone="info">{note?.text}</FormNote>;
  return (
    <form onSubmit={submit} className="space-y-4">
      <fieldset>
        <legend className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Your rating for {name}</legend>
        <div className="mt-2 flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={rating === n}
              aria-label={`${n} of 5`}
              onClick={() => setRating(n)}
              className={`h-10 w-10 rounded-full border text-[13px] ${n <= rating ? "border-gold bg-cream text-ink" : "border-gold/30 text-cream/60"}`}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <input name="title" maxLength={120} placeholder="Title (optional)" className="w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream placeholder:text-cream/30 focus:border-gold focus:outline-none" />
      <textarea name="comment" rows={3} maxLength={2000} placeholder="What did you love?" className="w-full rounded-2xl border border-gold/20 bg-ink px-4 py-3 text-base text-cream placeholder:text-cream/30 focus:border-gold focus:outline-none" />
      <label className="block text-[13px] text-cream/60">
        Photo (optional, JPG, PNG, WebP or AVIF, under 2 MB)
        <input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="mt-2 block w-full text-cream/70" />
      </label>
      <FormNote tone={note?.tone ?? "info"}>{note?.text}</FormNote>
      <Button type="submit" pending={pending}>
        Send review
      </Button>
    </form>
  );
}
