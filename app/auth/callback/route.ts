import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { nextPathSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Email links (sign-in link, signup confirmation) land here with ?code=&next=.
// Exchanges the code for a session cookie, then sends the user to `next` (default /account).

function siteOrigin(request: NextRequest): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NODE_ENV === "production" && site) return site.replace(/\/$/, "");
  return request.nextUrl.origin;
}

export async function GET(request: NextRequest) {
  const origin = siteOrigin(request);
  const code = request.nextUrl.searchParams.get("code");
  const next = nextPathSchema.parse(request.nextUrl.searchParams.get("next"));

  if (code) {
    try {
      const supabase = await createServerSupabase();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(`${origin}${next}`);
      console.error("auth/callback", error.message);
    } catch (error) {
      console.error("auth/callback", error);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=link`);
}
