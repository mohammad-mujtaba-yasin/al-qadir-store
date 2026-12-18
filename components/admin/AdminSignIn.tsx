// Safe to restyle. Shown by app/admin/layout.tsx instead of the admin page when there is no admin session.
// Signed out: sends the visitor to /login?next=<the admin page they asked for>, so they come back to it.
// Signed in without admin rights: explains, with no redirect (that would loop).

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

type Props = { signedIn: boolean };

export default function AdminSignIn({ signedIn }: Props) {
  const pathname = usePathname() ?? "/admin";
  const loginHref = `/login?next=${encodeURIComponent(pathname)}`;

  useEffect(() => {
    if (!signedIn) window.location.replace(loginHref);
  }, [signedIn, loginHref]);

  return (
    <main className="mx-auto max-w-md px-5 py-16 md:py-24">
      <p className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Admin</p>
      <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
        {signedIn ? "Admins only" : "Please sign in"}
      </h1>
      <p className="mt-3 text-cream/70">
        {signedIn
          ? "This account is not an admin. Sign in with an admin email to continue."
          : "Taking you to sign in. You will come back here afterwards."}
      </p>
      <Link
        href={loginHref}
        className="mt-10 inline-block rounded-full bg-gold px-8 py-4 font-medium text-ink transition-colors hover:bg-goldlight"
      >
        Sign in
      </Link>
    </main>
  );
}
