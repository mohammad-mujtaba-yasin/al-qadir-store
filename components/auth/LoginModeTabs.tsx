export type LoginMode = "code" | "password";

type Props = { mode: LoginMode; onChange: (mode: LoginMode) => void };

const tab = "flex-1 rounded-full px-4 py-3 text-[13px] uppercase leading-5 tracking-[0.14em] transition-colors";

/** Never disabled: password sign-in must stay reachable while email codes are rate-limited. */
export default function LoginModeTabs({ mode, onChange }: Props) {
  return (
    <div className="flex gap-2 rounded-full border border-bone/20 p-1">
      {(["code", "password"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={mode === option}
          onClick={() => onChange(option)}
          className={`${tab} ${mode === option ? "bg-floral text-smoke" : "text-floral/70 hover:text-floral"}`}
        >
          {option === "code" ? "Email code" : "Password"}
        </button>
      ))}
    </div>
  );
}
