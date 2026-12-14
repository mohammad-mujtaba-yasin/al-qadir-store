import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { phoneSchema } from "@/lib/types-db";
import { profileRowSchema } from "@/lib/types-db-orders";

// Customer list for the future /admin/customers page: search by name, phone or email + totals.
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
export type Customer = z.infer<typeof customerSchema> & { whatsapp_url: string | null };

/** wa.me link for a 10 digit Indian mobile, prefilled with settings.whatsapp_prefill. */
export function whatsappLink(phone: string | null, prefill: string): string | null {
  if (!phone || !phoneSchema.safeParse(phone).success) return null;
  const base = `https://wa.me/91${phone}`;
  return prefill ? `${base}?text=${encodeURIComponent(prefill)}` : base;
}

export async function listCustomers(db: SupabaseClient, { q, page }: CustomerQuery) {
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
  const customers: Customer[] = z
    .array(customerSchema)
    .parse(list.data ?? [])
    .map((customer) => ({ ...customer, whatsapp_url: whatsappLink(customer.phone, prefillText) }));

  return {
    total: total.count,
    matched: list.count ?? 0,
    page,
    pageSize: CUSTOMERS_PAGE_SIZE,
    customers,
  };
}
