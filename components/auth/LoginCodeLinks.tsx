type Props = {
  codeSent: boolean;
  waitSeconds: number;
  pending: boolean;
  onResend: () => void;
  onChangeEmail: () => void;
  onUsePassword: () => void;
};

const textButton =
  "text-[13px] uppercase leading-5 tracking-[0.14em] text-gold hover:text-goldlight disabled:text-cream/40";

/** Small links under the email-code form. "Use password instead" is never disabled. */
export default function LoginCodeLinks({ codeSent, waitSeconds, pending, onResend, onChangeEmail, onUsePassword }: Props) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-3">
      {codeSent && (
        <>
          <button type="button" onClick={onResend} disabled={pending || waitSeconds > 0} className={textButton}>
            {waitSeconds > 0 ? `Resend in ${waitSeconds}s` : "Resend code"}
          </button>
          <button type="button" onClick={onChangeEmail} className={textButton}>
            Use a different email
          </button>
        </>
      )}
      <button type="button" onClick={onUsePassword} className={textButton}>
        Use password instead
      </button>
    </div>
  );
}
