import type { ZodError } from "zod";

// What Server Actions return to useActionState forms. values keeps typed input after React resets the form.

export type FormState = {
  ok: boolean;
  message: string;
  errors: Record<string, string>;
  values: Record<string, string>;
};

export const initialFormState: FormState = { ok: false, message: "", errors: {}, values: {} };

export const SIGNED_OUT_MESSAGE = "Please sign in again.";

export function fail(message: string, errors: Record<string, string> = {}, values: Record<string, string> = {}): FormState {
  return { ok: false, message, errors, values };
}

export function done(message: string): FormState {
  return { ok: true, message, errors: {}, values: {} };
}

/** First message per field, keyed by field name. */
export function fieldErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

/** Text fields only, without React's internal $ACTION_* entries. */
export function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  });
  return values;
}
