// Safe to restyle. Courier choice for one order: surface couriers cheapest first, the cheapest pre-selected.
// One click Confirm books it (POST /api/shipping/confirm); with an AWB already booked, the same list is the
// "Change courier" step (the old AWB is cancelled on Shiprocket first).

"use client";

import { useEffect, useState } from "react";
import { Button, FormNote } from "@/components/ui/Form";
import { adminRequest } from "@/lib/admin-fetch";
import { formatINR } from "@/lib/catalog";
import type { CourierRate, Parcel } from "@/lib/shipping";

type Rates = { rates: CourierRate[]; selected: number | null; parcel: Parcel; mode: "live" | "test" | "off" };
type Props = { orderNumber: string; booked: boolean; onBooked: () => void };

export default function CourierPicker({ orderNumber, booked, onBooked }: Props) {
  const [open, setOpen] = useState(!booked);
  const [data, setData] = useState<Rates | null>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    void adminRequest<Rates>("/api/shipping/rates", "POST", { order_number: orderNumber }).then((r) => {
      if (!r.ok) return setError(r.error);
      setData(r);
      setChoice(r.selected);
    });
  }, [open, orderNumber]);

  async function confirm() {
    if (!choice || busy) return;
    setBusy(true);
    const r = await adminRequest("/api/shipping/confirm", "POST", { order_number: orderNumber, courier_company_id: choice });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setError("");
    setOpen(false);
    onBooked();
  }

  if (!open) {
    return (
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        Change courier
      </Button>
    );
  }
  return (
    <div className="space-y-4">
      {data?.mode === "test" && <FormNote tone="info">Test couriers (ALLOW_SHIPPING_MOCK, no Shiprocket login). AWBs start with TEST and ship nothing.</FormNote>}
      {data && (
        <p className="text-[13px] text-cream/60">
          Parcel {data.parcel.weight_kg} kg | {data.parcel.length_cm}x{data.parcel.breadth_cm}x{data.parcel.height_cm} cm | surface
        </p>
      )}
      {!data && !error && <p className="text-cream/60">Getting courier rates</p>}
      {data && data.rates.length === 0 && <p className="text-cream/70">No courier serves this pincode. Enter an AWB by hand below.</p>}
      <ul className="space-y-2" role="radiogroup" aria-label="Courier">
        {data?.rates.map((rate, i) => (
          <li key={rate.courier_company_id}>
            <label className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 ${choice === rate.courier_company_id ? "border-gold" : "border-gold/20"}`}>
              <span className="flex min-w-0 items-center gap-3">
                <input type="radio" name="courier" checked={choice === rate.courier_company_id} onChange={() => setChoice(rate.courier_company_id)} className="h-4 w-4 accent-gold" />
                <span className="min-w-0 break-words text-cream">
                  {rate.courier_name}
                  {i === 0 && <span className="ml-2 text-[13px] uppercase tracking-[0.14em] text-gold">Cheapest</span>}
                  <span className="block text-[13px] text-cream/60">{rate.etd || (rate.etd_days ? `${rate.etd_days} days` : "ETA not given")}</span>
                </span>
              </span>
              <span className="text-cream">{formatINR(rate.charge)}</span>
            </label>
          </li>
        ))}
      </ul>
      <FormNote tone="error">{error}</FormNote>
      <div className="flex flex-wrap gap-3">
        <Button type="button" pending={busy} disabled={!choice} onClick={() => void confirm()}>
          {booked ? "Confirm change" : "Confirm courier"}
        </Button>
        {booked && (
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
