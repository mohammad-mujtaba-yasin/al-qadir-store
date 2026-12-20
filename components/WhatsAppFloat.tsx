// Safe to restyle: classes, icons, position. Data: `contact` from the settings table (lib/site.ts).
// The footer keeps pb-40 on its last bar so these buttons never cover footer links.

import { SUPPORT_HOURS, displayPhone, telLink, whatsappUrl, type Contact } from "@/lib/links";

type Props = { contact: Contact };

const round = "flex h-14 w-14 items-center justify-center rounded-full transition-colors";

/** Fixed bottom-right on every page: WhatsApp (Floral White) with Call above it. Plain links, no JavaScript. */
export default function WhatsAppFloat({ contact }: Props) {
  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col gap-3 md:bottom-8 md:right-8">
      <a
        href={telLink(contact.phone)}
        aria-label={`Call ${displayPhone(contact.phone)}`}
        className={`${round} glass-float text-floral hover:border-bone/60`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
        </svg>
      </a>
      <a
        href={whatsappUrl(contact)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp. Support hours: ${SUPPORT_HOURS}`}
        title={`WhatsApp support: ${SUPPORT_HOURS}`}
        className={`${round} bg-floral text-smoke shadow-[0_12px_28px_-10px_rgb(17_18_13/0.9)] ring-1 ring-bone/30 hover:bg-bone`}
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
        </svg>
      </a>
    </div>
  );
}
