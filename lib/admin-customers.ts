import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { profileRowSchema } from "@/lib/types-db-orders";
import { phoneSchema } from "@/lib/validation";

// Customer list for /admin/customers: search by name, phone or email, totals, order stats.
// It reads every profile, so it needs the service client. Only app/api/admin/customers/route.ts
// calls it, after the 403 admin check, and passes the client in.

export const CUSTOMERS_PAGE_SIZE = 20;

// Characters that would break a PostgREST or() filter are rejected, not escaped.
export const customerQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(60)
    .regex(/^[^,()%*:"'\\]*$/, "Search cannot contain , ( ) % * : or quotes")
    .default(""),
  page: z.coerce.number().int().min(1).max(500).default(1),
});
export type CustomerQuery = z.infer<typeof customerQuerySchema>;

const customerSchema = profileRowSchema.pick({ id: true, name: true, phone: true, email: true, created_at: true });
const orderStatSchema = z.object({ user_id: z.string().uuid(), created_at: z.string() });

export type Customer = z.infer<typeof customerSchema> & {
  total_orders: number;
  last_order: string | null;
  call_url: string | null;
  whatsapp_url: string | null;
};
export type CustomerList = Awaited<ReturnType<typeof listCustomers>>;

/** wa.me link for a 10 digit Indian mobile, prefilled with settings.whatsapp_prefill. */
export function whatsappLink(phone: string | null, prefill: string): string | null {
  if (!phone || !phoneSchema.safeParse(phone).success) return null;
  const base = `https://wa.me/91${phone}`;
  return prefill ? `${base}?text=${encodeURIComponent(prefill)}` : base;
}

const maskPhone = (phone: string | null) => (phone ? `******${phone.slice(-4)}` : null);

/** Real orders only: COD, or prepaid that was paid (or later refunded). Newest first. */
async function orderStats(db: SupabaseClient, userIds: string[]) {
  const stats = new Map<string, { count: number; last: string }>();
  if (userIds.length === 0) return stats;

  const { data, error } = await db
    .from("orders")
    .select("user_id, created_at")
    .in("user_id", userIds)
    .or("payment_method.eq.cod,payment_status.in.(paid,refunded)")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`orderStats: ${error.message}`);

  for (const row of z.array(orderStatSchema).parse(data ?? [])) {
    const seen = stats.get(row.user_id);
    stats.set(row.user_id, { count: (seen?.count ?? 0) + 1, last: seen?.last ?? row.created_at });
  }
  return stats;
}

/** fullPhones false: phone shows only the last 4 digits and no call or WhatsApp link is sent. */
export async function listCustomers(db: SupabaseClient, { q, page }: CustomerQuery, { fullPhones = false } = {}) {
  const from = (page - 1) * CUSTOMERS_PAGE_SIZE;

  let search = db.from("profiles").select("id, name, phone, email, created_at", { count: "exact" });
  if (q) {
    const digits = q.replace(/\D/g, "");
    const filters = [`name.ilike.%${q}%`, `email.ilike.%${q}%`];
    if (digits) filters.push(`phone.ilike.%${digits}%`);
    search = search.or(filters.join(","));
  }

  const [list, total, prefill] = await Promise.all([
    search.order("created_at", { ascending: false }).range(from, from + CUSTOMERS_PAGE_SIZE - 1),
    db.from("profiles").select("id", { count: "exact", head: true }),
    db.from("settings").select("value").eq("key", "whatsapp_prefill").maybeSingle(),
  ]);
  if (list.error) throw new Error(`listCustomers: ${list.error.message}`);
  if (total.error || total.count === null) throw new Error("listCustomers: total count failed");

  const prefillText = typeof prefill.data?.value === "string" ? prefill.data.value : "";
  const rows = z.array(customerSchema).parse(list.data ?? []);
  const stats = await orderStats(db, rows.map((row) => row.id));

  const customers: Customer[] = rows.map((row) => ({
    ...row,
    phone: fullPhones ? row.phone : maskPhone(row.phone),
    total_orders: stats.get(row.id)?.count ?? 0,
    last_order: stats.get(row.id)?.last ?? null,
    call_url: fullPhones && row.phone ? `tel:+91${row.phone}` : null,
    whatsapp_url: fullPhones ? whatsappLink(row.phone, prefillText) : null,
  }));

  return { total: total.count, matched: list.count ?? 0, page, pageSize: CUSTOMERS_PAGE_SIZE, customers };
}
