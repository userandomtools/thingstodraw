import { z } from "zod";
import { SLUG_REGEX } from "@/schemas/drawing.schema";

export const contactSubmissionSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Enter your name.")
      .max(80, "Keep your name under 80 characters."),
    email: z
      .string()
      .trim()
      .min(1, "Enter a reply email address.")
      .max(160, "Keep your email address under 160 characters.")
      .email("Enter a valid email address."),
    drawingId: z
      .string()
      .trim()
      .refine((value) => value === "" || SLUG_REGEX.test(value), {
        message: "Use a lowercase drawing ID slug (letters, numbers, hyphens).",
      })
      .optional()
      .default(""),
    message: z
      .string()
      .trim()
      .min(10, "Share at least 10 characters so we can act on your note.")
      .max(2000, "Keep your message under 2,000 characters."),
  })
  .strict();

export type ContactSubmission = z.infer<typeof contactSubmissionSchema>;

export interface ContactFieldErrors {
  name?: string;
  email?: string;
  drawingId?: string;
  message?: string;
}

export type ContactValidationResult =
  | { ok: true; data: ContactSubmission }
  | { ok: false; errors: ContactFieldErrors };

export function validateContactSubmission(
  input: unknown,
): ContactValidationResult {
  const parsed = contactSubmissionSchema.safeParse(input);
  if (parsed.success) {
    return { ok: true, data: parsed.data };
  }

  const errors: ContactFieldErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (
      (field === "name" ||
        field === "email" ||
        field === "drawingId" ||
        field === "message") &&
      !errors[field]
    ) {
      errors[field] = issue.message;
    }
  }
  return { ok: false, errors };
}

export type ContactSink = (
  payload: ContactSubmission,
) => Promise<{ ok: true } | { ok: false; error: string }>;

export type ContactSubmitResult =
  | { status: "sent"; data: ContactSubmission }
  | { status: "invalid"; errors: ContactFieldErrors }
  | { status: "error"; error: string };

/**
 * Validates and submits a contact payload through an injected sink (such as a
 * server handler or local mock sink in automated checks). Never performs an
 * implicit network call or sends email when unconfigured.
 */
export async function submitContactWithSink(
  input: unknown,
  sink: ContactSink,
): Promise<ContactSubmitResult> {
  const validated = validateContactSubmission(input);
  if (!validated.ok) {
    return { status: "invalid", errors: validated.errors };
  }

  try {
    const outcome = await sink(validated.data);
    if (!outcome.ok) {
      return { status: "error", error: outcome.error };
    }
    return { status: "sent", data: validated.data };
  } catch {
    return {
      status: "error",
      error: "Message delivery failed. Please try again later.",
    };
  }
}

/**
 * Returns `false` until the site owner configures a real server-side contact
 * endpoint and authorizes live delivery.
 */
export function isContactChannelConfigured(): boolean {
  return Boolean(process.env.CONTACT_ENDPOINT_URL?.trim());
}
