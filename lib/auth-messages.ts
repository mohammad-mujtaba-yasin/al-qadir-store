// Short, plain messages for Supabase auth errors. Never show raw provider text to customers.

type AuthErrorLike = { code?: string; status?: number; message?: string } | null;

export function authErrorMessage(error: AuthErrorLike): string {
  const code = error?.code ?? "";
  if (code === "invalid_credentials") return "Email or password is wrong.";
  if (code === "email_not_confirmed") return "Please confirm your email first. Check your inbox.";
  if (code === "otp_expired") return "That code is wrong or expired. Request a new one.";
  if (code === "user_already_exists" || code === "email_exists") return "This email already has an account. Please sign in.";
  if (code === "weak_password") return "Choose a stronger password.";
  if (code === "email_address_invalid") return "Enter a valid email.";
  if (code === "signup_disabled") return "New accounts are paused right now. Please call or WhatsApp us.";
  if (code.startsWith("over_") || error?.status === 429) return "Too many tries. Please wait a minute and try again.";
  return "Something went wrong. Please try again.";
}

export const AUTH_UNAVAILABLE = "Sign in is not available right now. Please try again later.";
export const OTP_RATE_LIMITED = "Too many codes sent. Wait 1 min and try once. Or use password below.";
export const SIGNUP_RATE_LIMITED = "Too many emails sent. Wait 1 min and try once.";

/** Seconds Supabase wants us to wait (429 / over_* codes), or null for any other error. */
export function rateLimitSeconds(error: AuthErrorLike): number | null {
  if (!(error?.code ?? "").startsWith("over_") && error?.status !== 429) return null;
  const match = error?.message?.match(/(\d+)\s*second/);
  return match ? Number(match[1]) : 60;
}
