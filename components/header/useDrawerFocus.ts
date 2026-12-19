// Logic only, nothing to restyle. Used by MobileMenu: locks scroll, traps focus, Escape closes,
// and focus returns to the menu button on close (keyboard and screen readers).

import { useEffect, type RefObject } from "react";

export function useDrawerFocus(
  open: boolean,
  panel: RefObject<HTMLDivElement | null>,
  opener: RefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const focusables = () => Array.from(panel.current?.querySelectorAll<HTMLElement>("a, button") ?? []);
    focusables()[0]?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return onClose();
      if (event.key !== "Tab") return;
      const items = focusables();
      const first = items[0];
      if (!panel.current?.contains(document.activeElement)) {
        event.preventDefault();
        return first?.focus();
      }
      const last = items[items.length - 1];
      const wrapTo = event.shiftKey ? (document.activeElement === first ? last : null) : document.activeElement === last ? first : null;
      if (!wrapTo) return;
      event.preventDefault();
      wrapTo.focus();
    };
    window.addEventListener("keydown", onKey);
    const button = opener.current;
    return () => {
      root.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      button?.focus();
    };
    // onClose is a fresh closure each render; the effect only needs to rerun when `open` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}
