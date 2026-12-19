import { useSyncExternalStore } from "react";
import { cartCount, parseCart, withAdded, withQty } from "@/lib/cart";
import type { CartItem } from "@/lib/types";

// Browser cart store. localStorage holds ONLY [{ id, qty }] (key below) and every read goes through
// parseCart, so a hand-edited price or a junk entry is simply ignored. No React context: components
// subscribe with the hooks below, so a qty change re-renders only the badge and the drawer.
// Prices are never stored here; the drawer asks POST /api/cart/quote.

const CART_KEY = "alqadir:cart";
const COUPON_KEY = "alqadir:coupon";
const listeners = new Set<() => void>();
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: [] };
let drawerOpen = false;

const emit = () => listeners.forEach((listener) => listener());

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Private mode or full storage: the cart lives for this page view only.
  }
  emit();
}

export function getCart(): CartItem[] {
  const raw = readRaw(CART_KEY);
  if (raw !== cache.raw) cache = { raw, items: parseCart(raw ?? "[]") };
  return cache.items;
}

const save = (items: CartItem[]) => write(CART_KEY, JSON.stringify(items.map(({ id, qty }) => ({ id, qty }))));

export const cart = {
  add: (id: string, qty = 1) => save(withAdded(getCart(), id, qty)),
  setQty: (id: string, qty: number) => save(withQty(getCart(), id, qty)),
  remove: (id: string) => save(getCart().filter((item) => item.id !== id)),
  /** Drop lines the server says are gone (hidden, deleted or sold out). */
  prune: (ids: string[]) => ids.length > 0 && save(getCart().filter((item) => !ids.includes(item.id))),
  clear: () => save([]),
  open: () => ((drawerOpen = true), emit()),
  close: () => ((drawerOpen = false), emit()),
  getCoupon: () => readRaw(COUPON_KEY) ?? "",
  setCoupon: (code: string) => write(COUPON_KEY, code ? code.trim().toUpperCase().slice(0, 20) : null),
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => (event.key === CART_KEY || event.key === COUPON_KEY) && listener();
  window.addEventListener("storage", onStorage); // other tabs
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: CartItem[] = [];
export const useCartItems = () => useSyncExternalStore(subscribe, getCart, () => EMPTY);
export const useCartCount = () => useSyncExternalStore(subscribe, () => cartCount(getCart()), () => 0);
export const useDrawerOpen = () => useSyncExternalStore(subscribe, () => drawerOpen, () => false);
export const useCoupon = () => useSyncExternalStore(subscribe, cart.getCoupon, () => "");
