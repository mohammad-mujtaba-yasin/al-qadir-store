import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";

// Shared form pieces: dark inputs on card, gold pill button, short notes. No hooks, so usable anywhere.

export const labelClass = "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold";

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
      <span className="mt-2 flex items-center rounded-2xl border border-gold/20 bg-ink transition-colors focus-within:border-gold">
        {addon && <span className="pl-4 text-cream/60">{addon}</span>}
        <input
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="w-full rounded-2xl bg-transparent px-4 py-3 text-base text-cream placeholder:text-cream/30 focus:outline-none read-only:text-cream/60"
          {...input}
        />
      </span>
      {error && (
        <span id={errorId} className="mt-2 block text-[13px] leading-5 text-goldlight">
          {error}
        </span>
      )}
    </label>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { pending?: boolean; variant?: "gold" | "outline" };

export function Button({ pending, variant = "gold", className = "", disabled, children, ...rest }: ButtonProps) {
  const look =
    variant === "gold"
      ? "bg-gold text-ink hover:bg-goldlight"
      : "border border-gold/40 text-cream hover:border-gold";
  return (
    <button
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={`rounded-full px-8 py-4 font-medium transition-colors disabled:opacity-60 ${look} ${className}`}
      {...rest}
    >
      {pending ? "Please wait" : children}
    </button>
  );
}

export function FormNote({ tone, children }: { tone: "error" | "info"; children?: ReactNode }) {
  if (!children) return null;
  const look = tone === "error" ? "border-goldlight/40 text-goldlight" : "border-gold/20 text-cream/80";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-2xl border px-4 py-3 text-[13px] leading-5 ${look}`}>
      {children}
    </p>
  );
}
