import { signOut } from "@/app/auth/actions";

export default function SignOutButton() {
  return (
    <form action={signOut}>
      <button type="submit" className="uppercase tracking-[0.14em] text-cream/60 transition-colors hover:text-gold">
        Sign out
      </button>
    </form>
  );
}
