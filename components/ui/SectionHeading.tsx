// Safe to restyle. Editorial section heading: small letter-spaced Bone label, big Bodoni Moda title, hairline.
// Every text comes from the caller (DB rows or existing copy); the label falls back to the section number.
// The heading overlaps a ghost copy of its own title (7% Bone), which drifts sideways on desktop (ScrollFx).

import Link from "next/link";

type Props = {
  id?: string;
  title: string;
  subtitle?: string | null;
  label?: string;
  index?: number;
  action?: { href: string; label: string } | null;
  as?: "h1" | "h2";
};

export default function SectionHeading({ id, title, subtitle, label, index, action, as: Tag = "h2" }: Props) {
  const eyebrow = label ?? (index !== undefined ? String(index).padStart(2, "0") : null);
  return (
    <div className="relative isolate flex flex-wrap items-end justify-between gap-x-6 gap-y-5" data-reveal>
      <div className="pointer-events-none absolute -inset-x-5 -top-10 -z-10 overflow-hidden md:-inset-x-8 md:-top-16" aria-hidden="true">
        <span className="ghost-word block [font-size:clamp(4.5rem,17vw,12rem)]" data-drift="60">
          {title}
        </span>
      </div>
      <div className="min-w-0 max-w-2xl">
        {eyebrow && (
          <p className="eyebrow flex items-center gap-4">
            <span>{eyebrow}</span>
            <span className="h-px w-12 bg-bone/30" aria-hidden="true" />
          </p>
        )}
        <Tag id={id} className={`${Tag === "h1" ? "h1" : "h2"} mt-5 break-words text-balance`}>
          {title}
        </Tag>
        {subtitle && <p className="mt-4 max-w-md text-bone/80">{subtitle}</p>}
      </div>
      {action && (
        <Link href={action.href} className="nav-link gap-3 border-b border-bone/30 hover:border-floral">
          {action.label}
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </Link>
      )}
    </div>
  );
}
