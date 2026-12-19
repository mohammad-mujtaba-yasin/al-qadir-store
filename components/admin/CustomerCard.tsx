// Safe to restyle: classes and markup. Keep the data, links and handlers as they are.

import type { Customer } from "@/lib/admin-customers";

type Props = { customer: Customer };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold";
const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** call_url and whatsapp_url are null when the API masked the number. */
export default function CustomerCard({ customer }: Props) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-gold/10 bg-card p-5 md:p-8">
      <h2 className="font-serif text-xl font-semibold leading-7 text-cream">{customer.name || "No name yet"}</h2>
      <p className="mt-1 break-all text-[13px] leading-5 text-cream/60">{customer.email ?? "No email"}</p>
      <p className="mt-3 text-cream">{customer.phone ? `+91 ${customer.phone}` : "No phone yet"}</p>

      <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-gold/20 pt-4">
        <div>
          <dt className={small}>Orders</dt>
          <dd className="mt-1 text-cream">{customer.total_orders}</dd>
        </div>
        <div>
          <dt className={small}>Last order</dt>
          <dd className="mt-1 text-cream">{customer.last_order ? day.format(new Date(customer.last_order)) : "None"}</dd>
        </div>
      </dl>

      {(customer.call_url || customer.whatsapp_url) && (
        <div className="mt-auto flex flex-wrap gap-3 pt-6">
          {customer.call_url && (
            <a
              href={customer.call_url}
              className="rounded-full border border-gold/40 px-8 py-4 font-medium text-cream transition-colors hover:border-gold"
            >
              Call
            </a>
          )}
          {customer.whatsapp_url && (
            <a
              href={customer.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-gold px-8 py-4 font-medium text-ink transition-colors hover:bg-goldlight"
            >
              WhatsApp
            </a>
          )}
        </div>
      )}
    </article>
  );
}
