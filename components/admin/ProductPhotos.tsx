// Safe to restyle. Photo strip for one product: add (image route), make first, remove (PATCH images).
// The first photo is the one shown on cards and as the page's main image.

"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import { adminRequest } from "@/lib/admin-fetch";

type Props = { productId: string; images: string[]; onChanged: () => void; onError: (message: string) => void };

const small = "inline-flex min-h-11 items-center text-[13px] uppercase leading-5 tracking-[0.14em] text-gold hover:text-goldlight disabled:text-cream/30";

export default function ProductPhotos({ productId, images, onChanged, onError }: Props) {
  const [busy, setBusy] = useState(false);

  async function run(task: Promise<{ ok: boolean; error?: string }>) {
    setBusy(true);
    const result = await task;
    setBusy(false);
    if (!result.ok) return onError(result.error ?? "Something went wrong.");
    onChanged();
  }

  const save = (next: string[]) => run(adminRequest(`/api/admin/products/${productId}`, "PATCH", { images: next }));
  /** Several photos at once: checked first, then uploaded one after another (the route adds one per call). */
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    if (files.some((file) => file.size > 2 * 1024 * 1024)) return onError("Each image must be under 2 MB.");
    setBusy(true);
    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      const result = await adminRequest(`/api/admin/products/${productId}/image`, "POST", form);
      if (!result.ok) {
        setBusy(false);
        return onError(result.ok ? "" : result.error);
      }
    }
    setBusy(false);
    onChanged();
  };

  return (
    <div>
      {images.length === 0 ? (
        <p className="text-[13px] leading-5 text-cream/50">No photos yet. A line drawing of the bottle shows instead.</p>
      ) : (
        <ul className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {images.map((url, index) => (
            <li key={url} className="w-24 shrink-0">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-gold/10 bg-ink">
                <Image src={url} alt="" fill sizes="96px" className="object-cover" />
              </div>
              <div className="mt-2 flex flex-col gap-1">
                {index > 0 && (
                  <button type="button" className={small} disabled={busy} onClick={() => void save([url, ...images.filter((u) => u !== url)])}>
                    Use as main photo
                  </button>
                )}
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center text-[13px] uppercase leading-5 tracking-[0.14em] text-cream/50 hover:text-cream disabled:text-cream/20"
                  disabled={busy}
                  onClick={() => window.confirm("Remove this photo?") && void save(images.filter((u) => u !== url))}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <label className={`${small} mt-4 cursor-pointer`}>
        {busy ? "Saving" : "Add photos"}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" multiple disabled={busy} onChange={(event) => void upload(event)} />
      </label>
    </div>
  );
}
