// Safe to restyle. Coupon list: add, edit, switch on/off, delete. Data from /api/admin/coupons (403 otherwise).

"use client";

import { useCallback, useEffect, useState } from "react";
import CouponForm from "@/components/admin/CouponForm";
import { Button, FormNote } from "@/components/ui/Form";
import type { AdminCoupon } from "@/lib/admin-coupons";
import { adminRequest } from "@/lib/admin-fetch";

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";
const action = `${small} text-gold hover:text-goldlight disabled:text-cream/30`;
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

function describe(c: AdminCoupon) {
  const value = c.discount_type === "percent" ? `${c.discount_value}% off` : `Rs ${c.discount_value} off`;
  const parts = [value, c.min_order ? `min Rs ${c.min_order}` : null, c.max_discount ? `max Rs ${c.max_discount}` : null];
  if (c.usage_limit) parts.push(`${c.used_count}/${c.usage_limit} used`);
  if (c.ends_at) parts.push(`ends ${day.format(new Date(c.ends_at))}`);
  return parts.filter(Boolean).join(" | ");
}

export default function CouponsManager() {
  const [coupons, setCoupons] = useState<AdminCoupon[] | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const result = await adminRequest<{ coupons: AdminCoupon[] }>("/api/admin/coupons");
    if (!result.ok) return setError(result.error);
    setError("");
    setCoupons(result.coupons);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(url: string, method: "PATCH" | "DELETE", body?: object) {
    setBusy(true);
    const result = await adminRequest(url, method, body);
    setBusy(false);
    if (!result.ok) return setError(result.error);
    await load();
  }
  const saved = () => (setEditing(null), void load());

  return (
    <div className="mt-10 space-y-6">
      <FormNote tone="error">{error}</FormNote>
      {editing === "new" ? (
        <div className="rounded-2xl border border-gold/20 bg-card p-5 md:p-8">
          <CouponForm onSaved={saved} onCancel={() => setEditing(null)} />
        </div>
      ) : (
        <Button type="button" onClick={() => setEditing("new")}>
          Add coupon
        </Button>
      )}

      {coupons === null ? (
        <p className="text-cream/60">Loading coupons</p>
      ) : coupons.length === 0 ? (
        <p className="text-cream/60">No coupons yet.</p>
      ) : (
        <ul className="grid gap-6 lg:grid-cols-2">
          {coupons.map((c) => {
            const url = `/api/admin/coupons/${encodeURIComponent(c.code)}`;
            return (
              <li key={c.id} className={`min-w-0 rounded-2xl border bg-card p-5 md:p-8 ${c.is_active ? "border-gold/20" : "border-gold/10 opacity-70"}`}>
                <p className={`${small} ${c.is_active ? "text-gold" : "text-cream/40"}`}>{c.is_active ? "Active" : "Off"}</p>
                <h2 className="mt-1 break-all font-serif text-xl font-semibold text-cream">{c.code}</h2>
                <p className="text-[13px] leading-5 text-cream/60">{describe(c)}</p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 border-t border-gold/20 pt-4">
                  <button type="button" className={action} disabled={busy} onClick={() => void run(url, "PATCH", { is_active: !c.is_active })}>
                    {c.is_active ? "Switch off" : "Switch on"}
                  </button>
                  <button type="button" className={action} onClick={() => setEditing(editing === c.code ? null : c.code)}>
                    {editing === c.code ? "Close" : "Edit"}
                  </button>
                  <button
                    type="button"
                    className={`${small} text-cream/50 hover:text-cream`}
                    disabled={busy}
                    onClick={() => window.confirm(`Delete ${c.code}?`) && void run(url, "DELETE")}
                  >
                    Delete
                  </button>
                </div>
                {editing === c.code && (
                  <div className="mt-6 border-t border-gold/20 pt-6">
                    <CouponForm coupon={c} onSaved={saved} onCancel={() => setEditing(null)} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
