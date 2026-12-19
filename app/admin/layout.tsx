import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import AdminSignIn from "@/components/admin/AdminSignIn";
import SignOutButton from "@/components/ui/SignOutButton";
import TopBar from "@/components/ui/TopBar";
import { getAdminEmail } from "@/lib/admin";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin | AL QADIR" },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/settings", label: "Settings" },
];

// The only page-level admin check (CLAUDE.md). Every admin API checks again and returns 403.
// Without an admin session the page itself is never shown: AdminSignIn sends the visitor to
// /login?next=<this admin page> (a layout cannot read the URL, the browser can).
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const email = await getAdminEmail();
  if (!email) return <AdminSignIn signedIn={(await getSessionUser()) !== null} />;

  return (
    <div className="min-h-screen">
      <TopBar label="Admin">
        <SignOutButton />
      </TopBar>
      <nav className="border-b border-gold/20" aria-label="Admin">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-6 overflow-x-auto px-5 md:px-8">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap py-4 text-[13px] uppercase leading-5 tracking-[0.14em] text-gold hover:text-goldlight"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-5 py-10 md:px-8 md:py-16">{children}</main>
      <footer className="mx-auto max-w-7xl break-all px-5 pb-10 text-[13px] leading-5 text-cream/40 md:px-8">
        Signed in as {email}
      </footer>
    </div>
  );
}
