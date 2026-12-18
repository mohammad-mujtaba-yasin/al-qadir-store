import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** One ?param from the URL after hydration (null on the server), so the page itself stays static. */
export function useQueryParam(name: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}
