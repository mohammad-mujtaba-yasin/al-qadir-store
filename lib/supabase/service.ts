import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Service-role client: bypasses RLS and sees every row.
// Import ONLY from app/api/**/route.ts. Never from pages, layouts, components or client code.
// Other lib files that need it take the client as a parameter from the route.
export function createServiceClient(): SupabaseClient {
  if (typeof window !== "undefined") throw new Error("createServiceClient is server-only");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
