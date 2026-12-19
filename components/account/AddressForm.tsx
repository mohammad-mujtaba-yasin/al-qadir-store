"use client";

import { useActionState } from "react";
import { saveAddress } from "@/app/account/addresses/actions";
import { Button, Field, FormNote, labelClass } from "@/components/ui/Form";
import { initialFormState } from "@/lib/form-state";
import type { AddressRow } from "@/lib/types-db-orders";

type Props = { address?: AddressRow; defaults?: { name: string; phone: string } };

/** Add form when `address` is missing, edit form when it is given. */
export default function AddressForm({ address, defaults }: Props) {
  const [state, action, pending] = useActionState(saveAddress, initialFormState);
  const start: Record<string, string> = address
    ? {
        name: address.name,
        phone: address.phone,
        address_line1: address.address_line1,
        address_line2: address.address_line2 ?? "",
        city: address.city,
        state: address.state,
        pincode: address.pincode,
      }
    : { name: defaults?.name ?? "", phone: defaults?.phone ?? "" };
  const value = (key: string) => state.values[key] ?? start[key] ?? "";
  const field = (key: string) => ({ name: key, defaultValue: value(key), error: state.errors[key] });

  return (
    <form action={action} noValidate className="space-y-5">
      {address && <input type="hidden" name="id" value={address.id} />}
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Full name" autoComplete="name" {...field("name")} />
        <Field
          label="Mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          addon="+91"
          {...field("phone")}
        />
      </div>
      <Field label="House, street, area" autoComplete="address-line1" {...field("address_line1")} />
      <Field label="Landmark (optional)" autoComplete="address-line2" {...field("address_line2")} />
      <div className="grid gap-5 md:grid-cols-3">
        <Field label="City" autoComplete="address-level2" {...field("city")} />
        <Field label="State" autoComplete="address-level1" {...field("state")} />
        <Field
          label="Pincode"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          {...field("pincode")}
        />
      </div>
      {!address?.is_default && (
        <label className="flex items-center gap-3">
          <input type="checkbox" name="is_default" className="h-5 w-5 accent-bone" />
          <span className={labelClass}>Use as default</span>
        </label>
      )}
      <FormNote tone={state.ok ? "info" : "error"}>{state.message}</FormNote>
      <Button type="submit" pending={pending}>
        {address ? "Update address" : "Save address"}
      </Button>
    </form>
  );
}
