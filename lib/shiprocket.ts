import type { CourierRate, Parcel } from "@/lib/shipping";
import { mockRates } from "@/lib/shiprocket-mock";

// Backend, Node runtime only (app/api/shipping/** and app/api/admin/orders/** routes). Talks to Shiprocket
// with SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD (an API user), pickup SHIPROCKET_PICKUP_LOCATION (ALQADIR_HOME),
// pincode SHIPROCKET_PICKUP_PINCODE, channel SHIPROCKET_CHANNEL_ID. Credentials are only checked by length
// and never logged. Without them booking is off and the admin types the AWB by hand. Test couriers (fake
// rates, TEST AWBs) need ALLOW_SHIPPING_MOCK=1 and never run in production: dev shares the live DB, so they
// must be switched on on purpose and only for test orders.

const API = "https://apiv2.shiprocket.in/v1/external";
let token: { value: string; until: number } | null = null;

export type ShiprocketMode = "live" | "test" | "off";
export function shiprocketMode(): ShiprocketMode {
  const ready = (process.env.SHIPROCKET_EMAIL ?? "").length > 0 && (process.env.SHIPROCKET_PASSWORD ?? "").length > 0;
  if (ready) return "live";
  return process.env.NODE_ENV !== "production" && process.env.ALLOW_SHIPPING_MOCK === "1" ? "test" : "off";
}

export const pickup = () => ({
  location: process.env.SHIPROCKET_PICKUP_LOCATION || "ALQADIR_HOME",
  pincode: process.env.SHIPROCKET_PICKUP_PINCODE || "431001",
  channelId: process.env.SHIPROCKET_CHANNEL_ID || "",
});

async function auth(): Promise<string> {
  if (token && token.until > Date.now()) return token.value;
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: process.env.SHIPROCKET_EMAIL, password: process.env.SHIPROCKET_PASSWORD }),
    signal: AbortSignal.timeout(20_000),
  });
  const body = (await res.json().catch(() => ({}))) as { token?: string };
  if (!res.ok || !body.token) throw new Error(`Shiprocket login failed (${res.status})`);
  token = { value: body.token, until: Date.now() + 8 * 86_400_000 }; // tokens last 10 days
  return body.token;
}

export async function shiprocket<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init.method ?? "GET",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${await auth()}` },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(20_000), // well inside the 2-minute booking lock
  });
  const body = (await res.json().catch(() => ({}))) as T & { message?: string };
  if (!res.ok) throw new Error(`Shiprocket ${path.split("?")[0]} ${res.status}: ${String(body.message ?? "").slice(0, 120)}`);
  return body;
}

type Serviceability = {
  data?: { available_courier_companies?: { courier_company_id: number; courier_name: string; rate: number; etd?: string; estimated_delivery_days?: string; cod?: number; is_surface?: boolean }[] };
};

/** Surface couriers that serve this pincode for this parcel, unsorted. */
export async function getRates(delivery: string, parcel: Parcel, cod: boolean, value: number): Promise<CourierRate[]> {
  const mode = shiprocketMode();
  if (mode === "off") throw new Error("Shiprocket is not connected");
  if (mode === "test") return mockRates(parcel, cod);
  const query = new URLSearchParams({
    pickup_postcode: pickup().pincode,
    delivery_postcode: delivery,
    weight: String(parcel.weight_kg),
    length: String(parcel.length_cm),
    breadth: String(parcel.breadth_cm),
    height: String(parcel.height_cm),
    cod: cod ? "1" : "0",
    declared_value: String(value),
  });
  const body = await shiprocket<Serviceability>(`/courier/serviceability/?${query}`);
  return (body.data?.available_courier_companies ?? [])
    .filter((c) => c.is_surface !== false)
    .map((c) => ({
      courier_company_id: c.courier_company_id,
      courier_name: c.courier_name,
      charge: Number(c.rate),
      etd: c.etd ?? "",
      etd_days: c.estimated_delivery_days ? Number(c.estimated_delivery_days) : null,
      cod: c.cod === 1,
    }));
}
