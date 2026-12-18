"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { AUTH_UNAVAILABLE, SIGNUP_RATE_LIMITED, authErrorMessage, rateLimitSeconds } from "@/lib/auth-messages";
import { fieldErrors } from "@/lib/form-state";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { useCooldown } from "@/lib/useCooldown";
import { signupSchema } from "@/lib/validation";

type Note = { tone: "error" | "info"; text: string } | null;

const RESEND_SECONDS = 60;

/**
 * The DB trigger creates the profile from name + phone in user metadata.
 * If Supabase signs the user in straight away, the phone is also filled here when still empty.
 * Each submit can send a confirmation email, so it is locked (ref + 60s cooldown) like the login code.
 */
export default function SignupForm() {
  const router = useRouter();
  const busy = useRef(false); // blocks a second submit before React re-renders the disabled button
  const cooldown = useCooldown();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [note, setNote] = useState<Note>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || cooldown.left > 0) return;
    const parsed = signupSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    const { name, email, phone, password } = parsed.data;
    busy.current = true;
    setPending(true);
    setNote(null);
    try {
      const supabase = await getBrowserSupabase();
      if (!supabase) return setNote({ tone: "error", text: AUTH_UNAVAILABLE });
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name, phone },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
        },
      });
      if (error) {
        const wait = rateLimitSeconds(error);
        if (wait !== null) cooldown.start(wait);
        return setNote({ tone: "error", text: wait === null ? authErrorMessage(error) : SIGNUP_RATE_LIMITED });
      }
      if (data.user?.identities?.length === 0) {
        return setNote({ tone: "error", text: "This email already has an account. Please sign in." });
      }
      if (!data.session) {
        cooldown.start(RESEND_SECONDS);
        return setNote({ tone: "info", text: `Check ${email} and tap the link to confirm your account.` });
      }
      await supabase.from("profiles").update({ phone }).eq("id", data.session.user.id).is("phone", null);
      router.replace("/account");
      router.refresh();
    } catch (error) {
      console.error("signup", error);
      setNote({ tone: "error", text: authErrorMessage(null) });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    // method="post": a tap before hydration must never put the password in the URL
    <form method="post" onSubmit={submit} onFocus={() => void getBrowserSupabase()} noValidate className="space-y-5">
      <Field label="Full name" name="name" autoComplete="name" error={errors.name} />
      <Field label="Email" name="email" type="email" inputMode="email" autoComplete="email" error={errors.email} />
      <Field
        label="Mobile"
        name="phone"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={10}
        addon="+91"
        error={errors.phone}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        error={errors.password}
      />
      <FormNote tone={note?.tone ?? "info"}>{note?.text}</FormNote>
      <Button type="submit" pending={pending} disabled={cooldown.left > 0} className="w-full">
        {cooldown.left > 0 ? `Resend in ${cooldown.left}s` : "Create account"}
      </Button>
    </form>
  );
}
