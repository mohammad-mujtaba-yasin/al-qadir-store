type Props = { shape?: "bottle" | "jar"; className?: string };

/** Thin Bone line drawing shown when a product photo is missing. */
export default function BottleMark({ shape = "bottle", className }: Props) {
  return (
    <svg
      viewBox="0 0 120 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {shape === "bottle" ? (
        <>
          <path d="M60 10C53 26 50 40 50 54h20c0-14-3-28-10-44Z" />
          <rect x="47" y="54" width="26" height="8" rx="1.5" />
          <path d="M53 62v10M67 62v10" />
          <path d="M44 72h32l16 18v76l-16 18H44l-16-18V90Z" />
          <path d="M44 72l-4 18v76l4 18M76 72l4 18v76l-4 18" opacity="0.45" />
          <path d="M28 124h64" opacity="0.3" />
        </>
      ) : (
        <>
          <path d="M60 40c-6 0-8 6-8 10h16c0-4-2-10-8-10Z" />
          <path d="M30 78c0-18 14-28 30-28s30 10 30 28Z" />
          <rect x="26" y="78" width="68" height="10" rx="2" />
          <path d="M30 88h60v82c0 8-6 14-14 14H44c-8 0-14-6-14-14Z" />
          <path d="M30 122h60M30 130h60" opacity="0.4" />
        </>
      )}
      <path d="M36 194h48" opacity="0.3" />
    </svg>
  );
}
