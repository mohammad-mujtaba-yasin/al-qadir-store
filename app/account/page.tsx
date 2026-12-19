import type { Metadata } from "next";
import Link from "next/link";
import AddressCard from "@/components/account/AddressCard";
import AddressForm from "@/components/account/AddressForm";
import ProfileForm from "@/components/account/ProfileForm";
import SignOutButton from "@/components/ui/SignOutButton";
import TopBar from "@/components/ui/TopBar";
import { getAccountData } from "@/lib/account";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const small = "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold";
const h2 = "font-serif text-[28px] font-semibold leading-9 text-cream";

/** Private and dynamic (cookies). Every read and write goes through RLS as the signed-in user. */
export default async function AccountPage() {
  const session = await requireUser("/account");
  const { profile, addresses } = await getAccountData(session);
  const email = profile?.email ?? session.user.email ?? "";

  return (
    <main className="min-h-screen">
      <TopBar>
        <SignOutButton />
      </TopBar>
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <div className="max-w-3xl">
          <p className={small}>Your account</p>
          <h1 className="mt-4 font-serif text-[40px] font-bold leading-[48px] tracking-[-0.01em] text-cream">
            {profile?.name || "Welcome"}
          </h1>
          <p className="mt-3 break-all text-cream/70">{email}</p>
          <Link
            href="/account/orders"
            className="mt-6 inline-block rounded-full border border-gold/40 px-8 py-4 text-cream transition-colors hover:border-gold"
          >
            Your orders
          </Link>

          <section className="mt-12 border-t border-gold/20 pt-8">
            <h2 className={h2}>Profile</h2>
            <div className="mt-6 rounded-2xl border border-gold/10 bg-card/25 p-5 md:p-8">
              <ProfileForm name={profile?.name ?? ""} phone={profile?.phone ?? ""} />
            </div>
          </section>

          <section className="mt-12 border-t border-gold/20 pt-8">
            <h2 className={h2}>Addresses</h2>
            {addresses.length === 0 ? (
              <p className="mt-3 text-cream/70">No saved addresses yet.</p>
            ) : (
              <ul className="mt-6 grid gap-6 md:grid-cols-2">
                {addresses.map((address) => (
                  <li key={address.id}>
                    <AddressCard address={address} />
                  </li>
                ))}
              </ul>
            )}
            <details className="mt-6 rounded-2xl border border-gold/10 bg-card/25 p-5 md:p-8" open={addresses.length === 0}>
              <summary className={`${small} cursor-pointer hover:text-goldlight`}>Add an address</summary>
              <div className="mt-6">
                <AddressForm defaults={{ name: profile?.name ?? "", phone: profile?.phone ?? "" }} />
              </div>
            </details>
          </section>
        </div>
      </div>
    </main>
  );
}
