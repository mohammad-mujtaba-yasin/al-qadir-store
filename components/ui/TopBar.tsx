import Link from "next/link";
import type { ReactNode } from "react";

type Props = { label?: string; children?: ReactNode };

/** Slim header for account, auth and admin pages. */
export default function TopBar({ label, children }: Props) {
  return (
    <header className="border-b border-gold/20">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:px-8">
        <Link href="/" className="font-serif text-xl font-semibold tracking-[0.2em] text-gold">
          AL QADIR
        </Link>
        <div className="flex items-center gap-5 text-[13px] uppercase leading-5 tracking-[0.14em] text-cream/60">
          {label && <span>{label}</span>}
          {children}
        </div>
      </div>
    </header>
  );
}
