import Razorpay from "razorpay";

// Backend, Node runtime only: app/api/checkout/razorpay/** routes. Keys come from server env
// (RAZORPAY_KEY_ID public id + RAZORPAY_KEY_SECRET, never sent to the browser). Test keys = test mode.

let client: Razorpay | null = null;

export function razorpay(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error("Razorpay keys are not configured");
  client ??= new Razorpay({ key_id: keyId, key_secret: keySecret });
  return client;
}

/** The public key id the Checkout popup needs. Safe to send to the browser. */
export const razorpayKeyId = () => process.env.RAZORPAY_KEY_ID ?? "";

/** Rupees -> paise, the unit Razorpay uses. */
export const toPaise = (rupees: number) => Math.round(rupees * 100);

/**
 * Asks Razorpay what was actually paid. Only "captured" or "authorized" payments for this Razorpay order
 * and exactly this amount count; anything else means the browser's claim does not match the DB total.
 */
export async function paymentMatches(paymentId: string, razorpayOrderId: string, amountPaise: number): Promise<boolean> {
  try {
    const payment = await razorpay().payments.fetch(paymentId);
    return (
      payment.order_id === razorpayOrderId &&
      Number(payment.amount) === amountPaise &&
      payment.currency === "INR" &&
      (payment.status === "captured" || payment.status === "authorized")
    );
  } catch (error) {
    console.error("razorpay payments.fetch", error instanceof Error ? error.message : "failed");
    return false;
  }
}
