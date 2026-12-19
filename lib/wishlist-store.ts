import { useSyncExternalStore } from "react";
import { isProductId } from "@/lib/cart";

// Browser wishlist. Guests: product ids in localStorage only. Signed in: the same local list is mirrored to
// the wishlist table (RLS: own rows only) with the anon-key browser client, which loads only when needed.
// Ids only, never prices; the /wishlist page prices them through POST /api/cart/quote.

const KEY = "alqadir:wishlist";
const MAX = 50;
const listeners = new Set<() => void>();
let cache: { raw: string | null; ids: string[] } = { raw: null, ids: [] };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {}
  if (raw === cache.raw) return cache.ids;
  let ids: string[] = [];
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    ids = Array.isArray(parsed) ? Array.from(new Set(parsed.filter(isProductId))).slice(0, MAX) : [];
  } catch {}
  cache = { raw, ids };
  return ids;
}

function save(ids: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(Array.from(new Set(ids)).slice(0, MAX)));
  } catch {}
  listeners.forEach((listener) => listener());
}

/** Cheap check before loading the Supabase client: only signed-in browsers have this cookie. */
const signedIn = () => typeof document !== "undefined" && /sb-[^=]+-auth-token/.test(document.cookie);

async function account() {
  if (!signedIn()) return null;
  const { getBrowserSupabase } = await import("@/lib/supabase/browser");
  const supabase = await getBrowserSupabase();
  const user = (await supabase?.auth.getSession())?.data.session?.user;
  return supabase && user ? { supabase, userId: user.id } : null;
}

export const wishlist = {
  async toggle(id: string) {
    const ids = read();
    const adding = !ids.includes(id);
    save(adding ? [id, ...ids] : ids.filter((x) => x !== id));
    const acc = await account().catch(() => null);
    if (!acc) return;
    const table = acc.supabase.from("wishlist");
    const { error } = adding
      ? await table.upsert({ user_id: acc.userId, product_id: id }, { onConflict: "user_id,product_id", ignoreDuplicates: true })
      : await table.delete().eq("user_id", acc.userId).eq("product_id", id);
    if (error) console.error("wishlist sync", error.message);
  },
  remove: (ids: string[]) => save(read().filter((x) => !ids.includes(x))),
  /** Signed in: merge this browser's list into the account and pull the account's list down. */
  async syncAccount() {
    const acc = await account().catch(() => null);
    if (!acc) return;
    const local = read();
    if (local.length > 0) {
      const rows = local.map((product_id) => ({ user_id: acc.userId, product_id }));
      await acc.supabase.from("wishlist").upsert(rows, { onConflict: "user_id,product_id", ignoreDuplicates: true });
    }
    const { data, error } = await acc.supabase.from("wishlist").select("product_id").eq("user_id", acc.userId);
    if (error) return console.error("wishlist load", error.message);
    save([...local, ...(data ?? []).map((row) => String(row.product_id)).filter((x) => !local.includes(x))]);
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => event.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: string[] = [];
export const useWishlist = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const useIsWished = (id: string) => useSyncExternalStore(subscribe, () => read().includes(id), () => false);
