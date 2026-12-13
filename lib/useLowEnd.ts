import { useSyncExternalStore } from "react";

type NetworkInfo = { saveData?: boolean; effectiveType?: string };
type DeviceNavigator = Navigator & { deviceMemory?: number; connection?: NetworkInfo };

function detectLowEnd(): boolean {
  const nav = navigator as DeviceNavigator;
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 3) return true;
  if (nav.connection?.saveData) return true;
  if (nav.connection?.effectiveType?.endsWith("2g")) return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const subscribe = () => () => {};

/** True on low-memory, Save-Data, 2G or reduced-motion devices: show static instead of animating. SSR renders false. */
export function useLowEnd(): boolean {
  return useSyncExternalStore(subscribe, detectLowEnd, () => false);
}
