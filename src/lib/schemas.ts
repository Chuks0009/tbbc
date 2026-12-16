import { z } from "zod";

// Shared by the forms (browser) and the server functions that store them.
export const applicationSchema = z.object({
  full_name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(200),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s().-]{7,20}$/, "Please enter a valid phone number"),
  country: z.string().trim().min(2, "Please enter your country").max(80),
  reason: z.string().trim().max(1000, "Please keep this under 1,000 characters"),
  trap: z.string().max(200).optional(),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(200),
  trap: z.string().max(200).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(200),
  message: z.string().trim().min(10, "Please write a short message").max(2000),
  trap: z.string().max(200).optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;

export type SubmitResult = { ok: true } | { ok: false; reason: "duplicate" | "failed" };

/** Field name -> first error message, for showing under each input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
