"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/account/actions";
import { Button, Field, FormNote } from "@/components/ui/Form";
import { initialFormState } from "@/lib/form-state";

type Props = { name: string; phone: string };

export default function ProfileForm({ name, phone }: Props) {
  const [state, action, pending] = useActionState(updateProfile, initialFormState);

  return (
    <form action={action} noValidate className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Field
          label="Full name"
          name="name"
          autoComplete="name"
          defaultValue={state.values.name ?? name}
          error={state.errors.name}
        />
        <Field
          label="Mobile"
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          addon="+91"
          defaultValue={state.values.phone ?? phone}
          error={state.errors.phone}
        />
      </div>
      <FormNote tone={state.ok ? "info" : "error"}>{state.message}</FormNote>
      <Button type="submit" pending={pending}>
        Save profile
      </Button>
    </form>
  );
}
