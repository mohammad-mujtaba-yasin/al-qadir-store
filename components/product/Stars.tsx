// Safe to restyle. Five Bone stars, filled up to `rating` (0-5, halves allowed) by clipping a filled row
// over an outlined row (no SVG ids, so any number of these can share a page). Decorative: the number is
// always written next to it for screen readers.

type Props = { rating: number; className?: string };

const STAR = "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9Z";

function Row({ filled, className }: { filled: boolean; className: string }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} viewBox="0 0 24 24" className={`${className} shrink-0`}>
          <path d={STAR} fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.25" />
        </svg>
      ))}
    </span>
  );
}

export default function Stars({ rating, className = "h-4 w-4" }: Props) {
  const percent = Math.max(0, Math.min(5, rating)) * 20;
  return (
    <span className="relative inline-flex text-bone" aria-hidden="true">
      <Row filled={false} className={className} />
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${percent}%` }}>
        <Row filled className={className} />
      </span>
    </span>
  );
}
