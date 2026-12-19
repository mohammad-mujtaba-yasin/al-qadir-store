import type { ReactNode } from "react";

type Props = { label?: string; children?: ReactNode };

/** Slim bar under the site header for account and admin pages (label + sign out). Nothing when empty. */
export default function TopBar({ label, children }: Props) {
  if (!label && !children) return null;

  return (
    <div className="border-b border-bone/20">
      <div className="mx-auto flex max-w-7xl items-center justify-end gap-5 px-5 py-4 text-[13px] uppercase leading-5 tracking-[0.14em] text-floral/60 md:px-8">
        {label && <span className="mr-auto text-bone">{label}</span>}
        {children}
      </div>
    </div>
  );
}
