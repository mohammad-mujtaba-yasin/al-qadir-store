import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { validWebhookSignature } from "@/lib/order-secrets";
import { applyPaymentEvent } from "@/lib/razorpay-webhook";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/checkout/razorpay/webhook (Razorpay -> us; set the URL + RAZORPAY_WEBHOOK_SECRET in the Razorpay
// dashboard, events payment.captured, order.paid, payment.failed).
// Fail closed: no secret or a bad X-Razorpay-Signature (HMAC of the exact raw body, timingSafeEqual) = 400.
// Idempotent: each X-Razorpay-Event-Id is processed once (webhook_events); a replay is answered 200 and does
// nothing. captured payment for exactly the DB total = paid + confirm_order(); failed = stays unpaid;
// amount/order mismatch = 400 and nothing changes.

const eventSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment: z.object({ entity: z.object({ id: z.string(), order_id: z.string().nullable(), amount: z.number(), currency: z.string(), status: z.string() }) }).optional(),
  }),
});
const HANDLED = new Set(["payment.captured", "order.paid", "payment.failed"]);

export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validWebhookSignature(raw, request.headers.get("x-razorpay-signature"))) {
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 400 });
  }
  let parsed: z.infer<typeof eventSchema>;
  try {
    parsed = eventSchema.parse(JSON.parse(raw));
  } catch {
    return NextResponse.json({ ok: false, error: "Bad payload" }, { status: 400 });
  }
  const eventId = request.headers.get("x-razorpay-event-id") ?? "";
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(eventId)) return NextResponse.json({ ok: false, error: "Missing event id" }, { status: 400 });

  const db = createServiceClient();
  const seen = await db.from("webhook_events").select("event_id").eq("event_id", eventId).maybeSingle();
  if (seen.error) {
    console.error("razorpay webhook seen", seen.error.message);
    return NextResponse.json({ ok: false, error: "Try again" }, { status: 500 }); // never process blind
  }
  if (seen.data) return NextResponse.json({ ok: true, duplicate: true });
  const payment = parsed.payload.payment?.entity;
  if (!HANDLED.has(parsed.event) || !payment) return NextResponse.json({ ok: true, ignored: parsed.event });

  try {
    const result = await applyPaymentEvent(db, parsed.event, payment);
    if (result.status === "mismatch") return NextResponse.json({ ok: false, error: "Amount or order mismatch" }, { status: 400 });
    const recorded = await db.from("webhook_events").upsert(
      { event_id: eventId, order_no: result.order_no, event: parsed.event },
      { onConflict: "event_id", ignoreDuplicates: true },
    );
    if (recorded.error) throw new Error(`record event: ${recorded.error.message}`); // the work itself is idempotent
    return NextResponse.json({ ok: true, result: result.status });
  } catch (error) {
    console.error("razorpay webhook", error instanceof Error ? error.message : "failed");
    return NextResponse.json({ ok: false, error: "Try again" }, { status: 500 }); // Razorpay retries
  }
}
