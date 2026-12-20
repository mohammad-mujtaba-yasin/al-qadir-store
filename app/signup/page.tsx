import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
};

/** Static shell. The form talks to Supabase from the browser with the anon key. */
export default function SignupPage() {
  return (
    <AuthShell
      eyebrow="Join AL QADIR"
      title="Create account"
      intro="Save your addresses and follow every order."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="inline-flex min-h-11 items-center text-bone transition-colors hover:text-floral">
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
