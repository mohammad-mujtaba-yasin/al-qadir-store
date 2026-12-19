// Safe to restyle: classes and markup. Contact + delivery fields. The browser checks use the same patterns
// as the server (lib/validation.ts addressSchema); the server is the one that decides.

import { Field } from "@/components/ui/Form";

export type AddressValues = {
  name: string;
  phone: string;
  email: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
};

type Props = { values: AddressValues; errors: Record<string, string>; onChange: (key: keyof AddressValues, value: string) => void };

export default function AddressFields({ values, errors, onChange }: Props) {
  const field = (key: keyof AddressValues) => ({
    name: key,
    value: values[key],
    error: errors[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => onChange(key, event.target.value),
  });
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Field label="Full name" autoComplete="name" required minLength={3} maxLength={60} {...field("name")} />
      <Field
        label="Mobile"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        addon="+91"
        required
        pattern="[6-9][0-9]{9}"
        maxLength={10}
        {...field("phone")}
      />
      <Field label="Email" type="email" inputMode="email" autoComplete="email" required className="md:col-span-2" {...field("email")} />
      <Field
        label="House, street, area"
        autoComplete="address-line1"
        required
        minLength={10}
        maxLength={200}
        className="md:col-span-2"
        {...field("address_line1")}
      />
      <Field label="Landmark (optional)" autoComplete="address-line2" maxLength={200} className="md:col-span-2" {...field("address_line2")} />
      <Field label="City" autoComplete="address-level2" required maxLength={60} {...field("city")} />
      <Field label="State" autoComplete="address-level1" required maxLength={60} {...field("state")} />
      <Field
        label="Pincode"
        inputMode="numeric"
        autoComplete="postal-code"
        required
        pattern="[1-9][0-9]{5}"
        maxLength={6}
        {...field("pincode")}
      />
    </div>
  );
}
