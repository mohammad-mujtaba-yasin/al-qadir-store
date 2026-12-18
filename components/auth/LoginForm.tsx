"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import LoginCodeLinks from "@/components/auth/LoginCodeLinks";
import LoginModeTabs, { type LoginMode } from "@/components/auth/LoginModeTabs";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { AUTH_UNAVAILABLE, OTP_RATE_LIMITED, authErrorMessage, rateLimitSeconds } from "@/lib/auth-messages";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { useCooldown } from "@/lib/useCooldown";
import { useQueryParam } from "@/lib/useQueryParam";
import { emailSchema, loginPasswordSchema, nextPathSchema, otpSchema } from "@/lib/validation";

type Note = { tone: "error" | "info"; text: string } | null;

const LINK_ERROR = "That link has expired or was opened on another device. Request a new code below.";
const RESEND_SECONDS = 60;

const nextPath = () => nextPathSchema.parse(new URLSearchParams(window.location.search).get("next"));

/** Email code first (no password to remember), password as the fallback. Anon key only. */
export default function LoginForm() {
  const router = useRouter();
  const linkError = useQueryParam("error") === "link";
  const busy = useRef(false); // blocks a second submit before React re-renders the disabled button
  const cooldown = useCooldown();
  const [mode, setMode] = useState<LoginMode>("code");
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState<Note>(null);

  const fail = (text: string) => setNote({ tone: "error", text });
  const finish = () => {
    router.replace(nextPath());
    router.refresh();
  };

  /** One request at a time. Anything thrown becomes a plain message, never a raw error. */
  async function guarded(task: (supabase: SupabaseClient) => Promise<void>) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setNote(null);
    try {
      const supabase = await getBrowserSupabase();
      if (!supabase) return fail(AUTH_UNAVAILABLE);
      await task(supabase);
    } catch (error) {
      console.error("login", error);
      fail(authErrorMessage(null));
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  async function sendCode(supabase: SupabaseClient, address: string) {
    cooldown.start(RESEND_SECONDS); // lock before the request, so it cannot be fired twice
    const redirect = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath())}`;
    const { error } = await supabase.auth.signInWithOtp({
      email: address,
      options: { shouldCreateUser: true, emailRedirectTo: redirect },
    });
    if (error) {
      const wait = rateLimitSeconds(error);
      cooldown.start(wait ?? 0); // other errors (offline, bad email) may retry at once
      return fail(wait === null ? authErrorMessage(error) : OTP_RATE_LIMITED);
    }
    setCodeSent(true);
    setNote({ tone: "info", text: `We sent a code to ${address}. You can also tap the link in that email.` });
  }

  async function verifyCode(supabase: SupabaseClient, address: string, token: FormDataEntryValue | null) {
    const parsed = otpSchema.safeParse(token);
    if (!parsed.success) return fail(parsed.error.issues[0].message);
    const { error } = await supabase.auth.verifyOtp({ email: address, token: parsed.data, type: "email" });
    if (error) return fail(authErrorMessage(error));
    finish();
  }

  async function withPassword(supabase: SupabaseClient, address: string, password: FormDataEntryValue | null) {
    const parsed = loginPasswordSchema.safeParse(password);
    if (!parsed.success) return fail(parsed.error.issues[0].message);
    const { error } = await supabase.auth.signInWithPassword({ email: address, password: parsed.data });
    if (error) return fail(authErrorMessage(error));
    finish();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const address = emailSchema.safeParse(email);
    if (!address.success) return fail(address.error.issues[0].message);
    const form = new FormData(event.currentTarget);
    if (mode === "password") return void guarded((s) => withPassword(s, address.data, form.get("password")));
    if (codeSent) return void guarded((s) => verifyCode(s, address.data, form.get("token")));
    if (cooldown.left === 0) void guarded((s) => sendCode(s, address.data));
  }

  function resend() {
    const address = emailSchema.safeParse(email);
    if (address.success && cooldown.left === 0) void guarded((s) => sendCode(s, address.data));
  }

  const waitLabel = `Resend in ${cooldown.left}s`;
  const shown = note ?? (linkError ? { tone: "error" as const, text: LINK_ERROR } : null);
  const sendLocked = mode === "code" && !codeSent && cooldown.left > 0;
  const label =
    mode === "password" ? "Sign in" : codeSent ? "Verify and sign in" : sendLocked ? waitLabel : "Send code";

  return (
    <div className="space-y-6">
      <LoginModeTabs mode={mode} onChange={(next) => (setMode(next), setNote(null))} />

      <form method="post" onSubmit={submit} onFocus={() => void getBrowserSupabase()} noValidate className="space-y-5">
        <Field
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          readOnly={mode === "code" && codeSent}
        />
        {mode === "code" && codeSent && (
          <Field label="Code" name="token" inputMode="numeric" autoComplete="one-time-code" maxLength={10} />
        )}
        {mode === "password" && <Field label="Password" name="password" type="password" autoComplete="current-password" />}
        <FormNote tone={shown?.tone ?? "info"}>{shown?.text}</FormNote>
        <Button type="submit" pending={pending} disabled={sendLocked} className="w-full">
          {label}
        </Button>
      </form>

      {mode === "code" && (
        <LoginCodeLinks
          codeSent={codeSent}
          waitSeconds={cooldown.left}
          pending={pending}
          onResend={resend}
          onChangeEmail={() => (setCodeSent(false), setNote(null))}
          onUsePassword={() => (setMode("password"), setNote(null))}
        />
      )}
    </div>
  );
}
