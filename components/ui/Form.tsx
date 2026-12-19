import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

// Shared form pieces: glass inputs, Floral White pill button, short notes. No hooks, so usable anywhere.

export const labelClass = "eyebrow";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  error?: string;
  addon?: string;
};

/** Labelled input. text-base keeps phones from zooming on focus. */
export function Field({ label, name, error, addon, className = "", ...input }: FieldProps) {
  const errorId = `${name}-error`;
  return (
    <label className={`block ${className}`}>
      <span className={labelClass}>{label}</span>
      <span className="mt-2 flex items-center rounded-2xl border border-bone/20 bg-floral/[0.06] transition-colors focus-within:border-bone/60">
        {addon && <span className="pl-4 text-floral/60">{addon}</span>}
        <input
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="w-full rounded-2xl bg-transparent px-4 py-3 text-base text-floral placeholder:text-bone/50 focus:outline-none read-only:text-floral/60"
          {...input}
        />
      </span>
      {error && (
        <span id={errorId} className="mt-2 block text-[13px] leading-5 text-floral">
          {error}
        </span>
      )}
    </label>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { pending?: boolean; variant?: "primary" | "outline" };

export function Button({ pending, variant = "primary", className = "", disabled, children, ...rest }: ButtonProps) {
  const look =
    variant === "primary"
      ? "bg-floral text-smoke hover:bg-bone"
      : "border border-bone/40 text-floral hover:border-bone";
  return (
    <button
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`inline-flex min-h-12 items-center justify-center rounded-full px-8 text-[13px] font-medium uppercase tracking-[0.18em] transition-colors disabled:opacity-60 ${look} ${className}`}
      {...rest}
    >
      {pending ? "Please wait" : children}
    </button>
  );
}

export function FormNote({ tone, children }: { tone: "error" | "info"; children?: ReactNode }) {
  if (!children) return null;
  const look = tone === "error" ? "border-floral/40 text-floral" : "border-bone/20 text-floral/80";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-2xl border px-4 py-3 text-[13px] leading-5 ${look}`}>
      {children}
    </p>
  );
}
