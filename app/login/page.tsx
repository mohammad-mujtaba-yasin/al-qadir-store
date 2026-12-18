import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

/** Static shell. The form talks to Supabase from the browser with the anon key. */
export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in"
      intro="Get a one-time code by email, or use your password."
      footer={
        <>
          New to AL QADIR?{" "}
          <Link href="/signup" className="text-gold transition-colors hover:text-goldlight">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
