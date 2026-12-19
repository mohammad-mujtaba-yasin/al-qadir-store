import { z } from "zod";

// CMS page block rule, pure zod (client-safe): shared by the admin page editor, the admin API and lib/pages.ts.

export const sectionSchema = z.object({
  key: z.string().trim().min(1).max(40),
  heading: z.string().trim().min(1).max(120),
  body: z.string().trim().max(3000),
});
export type PageSection = z.infer<typeof sectionSchema>;
