import type { CourierRate, Parcel } from "@/lib/shipping";

// DEVELOPMENT ONLY. A fake courier list used when Shiprocket has no login and NODE_ENV is not production
// (lib/shiprocket.ts shiprocketMode() === "test"), so the admin flow can be tried without spending wallet
// money. Names say "(test)" and AWBs start with TEST, so they can never be mistaken for real shipments.

export function mockRates(parcel: Parcel, cod: boolean): CourierRate[] {
  const slabs = Math.max(1, Math.ceil(parcel.weight_kg / 0.5));
  const list = [
    { id: 900001, name: "Test Surface Courier A (test)", base: 52, per: 30, days: 5 },
    { id: 900002, name: "Test Surface Courier B (test)", base: 61, per: 28, days: 4 },
    { id: 900003, name: "Test Surface Courier C (test)", base: 74, per: 25, days: 3 },
  ];
  return list.map((c) => ({
    courier_company_id: c.id,
    courier_name: c.name,
    charge: c.base + c.per * (slabs - 1) + (cod ? 30 : 0),
    etd: `${c.days} days`,
    etd_days: c.days,
    cod: true,
  }));
}

export function mockAwb(courierId: number): string {
  const random = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => (b % 10).toString()).join("");
  return `TEST${courierId}${random}`;
}
