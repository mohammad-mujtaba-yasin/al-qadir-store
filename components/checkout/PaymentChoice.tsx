// Safe to restyle: classes and markup. Pay online (Razorpay) or cash on delivery. The COD fee shown here is
// from settings; the server adds it again when the order is placed. Online payment hides itself when the
// Razorpay keys are not set (COD-only mode).

import { formatINR } from "@/lib/catalog";

type Method = "prepaid" | "cod";
type Props = { method: Method; onChange: (method: Method) => void; razorpay: boolean; codFee: number };

export default function PaymentChoice({ method, onChange, razorpay, codFee }: Props) {
  const options: { value: Method; title: string; note: string }[] = [
    ...(razorpay ? [{ value: "prepaid" as const, title: "Pay online", note: "UPI, cards, netbanking. No extra fee." }] : []),
    { value: "cod", title: "Cash on delivery", note: codFee > 0 ? `${formatINR(codFee)} COD fee.` : "Pay when it arrives." },
  ];
  return (
    <fieldset>
      <legend className="text-[13px] uppercase leading-5 tracking-[0.14em] text-gold">Payment</legend>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex cursor-pointer gap-3 rounded-2xl border p-5 transition-colors ${
              method === option.value ? "border-gold bg-card/25" : "border-gold/20 hover:border-gold/60"
            }`}
          >
            <input
              type="radio"
              name="payment_method"
              value={option.value}
              checked={method === option.value}
              onChange={() => onChange(option.value)}
              className="mt-1 h-4 w-4 accent-gold"
            />
            <span>
              <span className="block font-medium text-cream">{option.title}</span>
              <span className="block text-[13px] leading-5 text-cream/60">{option.note}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
