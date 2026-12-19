import { deleteAddress, setDefaultAddress } from "@/app/account/addresses/actions";
import AddressForm from "@/components/account/AddressForm";
import type { AddressRow } from "@/lib/types-db-orders";

type Props = { address: AddressRow };

const small = "text-[13px] uppercase leading-5 tracking-[0.14em]";

export default function AddressCard({ address }: Props) {
  const lines = [address.address_line1, address.address_line2, `${address.city}, ${address.state} ${address.pincode}`];

  return (
    <article className="h-full surface">
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-medium text-floral">{address.name}</p>
        {address.is_default && <p className={`${small} text-bone`}>Default</p>}
      </div>
      <address className="mt-2 not-italic text-floral/70">
        {lines.filter(Boolean).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
        <span className="block">+91 {address.phone}</span>
      </address>

      <div className={`${small} mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-bone/20 pt-4`}>
        {!address.is_default && (
          <form action={setDefaultAddress}>
            <input type="hidden" name="id" value={address.id} />
            <button type="submit" className="uppercase tracking-[0.14em] text-bone hover:text-floral">
              Make default
            </button>
          </form>
        )}
        <form action={deleteAddress}>
          <input type="hidden" name="id" value={address.id} />
          <button type="submit" className="uppercase tracking-[0.14em] text-floral/60 hover:text-floral">
            Delete
          </button>
        </form>
      </div>

      <details className="mt-4">
        <summary className={`${small} cursor-pointer text-bone hover:text-floral`}>Edit</summary>
        <div className="mt-6">
          <AddressForm address={address} />
        </div>
      </details>
    </article>
  );
}
