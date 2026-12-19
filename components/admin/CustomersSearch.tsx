// Safe to restyle: classes and markup. Keep the data, links and handlers as they are.

"use client";

import { useEffect, useState } from "react";
import CustomerCard from "@/components/admin/CustomerCard";
import { Button, Field, FormNote } from "@/components/ui/Form";
import type { CustomerList } from "@/lib/admin-customers";

type ApiResponse = ({ ok: true } & CustomerList) | { ok: false; error: string };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em] text-cream/60";

/** Debounced search against /api/admin/customers. The browser sends the admin's cookies (same origin). */
export default function CustomersSearch() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<CustomerList | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ q: q.trim(), page: String(page) });
        const res = await fetch(`/api/admin/customers?${params}`, { signal: controller.signal, cache: "no-store" });
        const body = (await res.json()) as ApiResponse;
        if (res.status === 403) throw new Error("Your session has ended. Please sign in again.");
        if (!body.ok) throw new Error(body.error);
        setData(body);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Could not load customers.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, page]);

  const pages = data ? Math.max(1, Math.ceil(data.matched / data.pageSize)) : 1;
  const summary = data ? `${data.total} customers${q.trim() ? ` | ${data.matched} found` : ""}` : "Loading";

  return (
    <div className="mt-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Field
          label="Search"
          name="q"
          type="search"
          value={q}
          maxLength={60}
          placeholder="Name, phone or email"
          className="w-full md:max-w-md"
          onChange={(event) => {
            setQ(event.target.value);
            setPage(1);
          }}
        />
        <p className={small} aria-live="polite">
          {summary}
        </p>
      </div>

      <div className="mt-6">
        <FormNote tone="error">{error}</FormNote>
      </div>

      {data && data.customers.length === 0 && !loading && (
        <p className="mt-8 rounded-2xl border border-gold/20 bg-card p-5 text-cream/70 md:p-8">No customers found.</p>
      )}

      <ul className={`mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
        {data?.customers.map((customer) => (
          <li key={customer.id}>
            <CustomerCard customer={customer} />
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <div className="mt-10 flex items-center justify-between gap-4 border-t border-gold/20 pt-6">
          <Button type="button" variant="outline" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <p className={small}>
            Page {page} of {pages}
          </p>
          <Button type="button" variant="outline" disabled={page >= pages || loading} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
