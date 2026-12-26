"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  submitContactWithSink,
  type ContactFieldErrors,
  type ContactSink,
} from "@/lib/contact-form";
import { SLUG_REGEX } from "@/schemas/drawing.schema";

export interface ContactFormProps {
  /** Whether a verified server-side delivery handler is configured. */
  configured: boolean;
  /** Optional injected submission sink (used in tests or future live wire-up). */
  onSubmitSink?: ContactSink;
}

/**
 * Accessible contact & drawing-ID feedback form.
 * Stays cleanly disabled whenever no real delivery channel is configured,
 * avoiding broken submissions or placeholder addresses.
 */
export function ContactForm({ configured, onSubmitSink }: ContactFormProps) {
  const searchParams = useSearchParams();
  const rawDrawingParam = (searchParams.get("drawing") ?? "").trim();
  const initialDrawingId = SLUG_REGEX.test(rawDrawingParam)
    ? rawDrawingParam
    : "";

  const isInteractive = configured && typeof onSubmitSink === "function";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [drawingId, setDrawingId] = useState(initialDrawingId);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const [statusError, setStatusError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isInteractive || !onSubmitSink) return;

    setIsSending(true);
    setStatusError(null);
    setSent(false);

    const result = await submitContactWithSink(
      { name, email, drawingId, message },
      onSubmitSink,
    );

    setIsSending(false);

    if (result.status === "invalid") {
      setErrors(result.errors);
      return;
    }

    if (result.status === "error") {
      setErrors({});
      setStatusError(result.error);
      return;
    }

    setErrors({});
    setSent(true);
    setName("");
    setEmail("");
    setDrawingId("");
    setMessage("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-describedby={isInteractive ? undefined : "contact-disabled-note"}
      className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-5 shadow-subtle sm:p-6"
    >
      {!isInteractive && (
        <p
          id="contact-disabled-note"
          className="rounded-button border border-border bg-paper-muted/75 px-3.5 py-2.5 text-sm font-semibold text-ink-secondary"
        >
          Direct messaging is currently turned off because no contact endpoint
          is active yet.
        </p>
      )}

      {initialDrawingId && (
        <p className="rounded-button border border-teal/25 bg-mint/30 px-3.5 py-2 text-sm font-semibold text-ink">
          Referenced drawing ID:{" "}
          <code className="rounded bg-surface px-1.5 py-0.5 text-xs font-bold text-ink">
            {initialDrawingId}
          </code>
        </p>
      )}

      {statusError && (
        <p
          role="alert"
          className="rounded-button border border-coral bg-coral/20 px-3.5 py-2.5 text-sm font-semibold text-ink"
        >
          {statusError}
        </p>
      )}

      {sent && (
        <p
          role="status"
          className="rounded-button border border-teal/35 bg-mint/45 px-3.5 py-2.5 text-sm font-semibold text-ink"
        >
          Your note was recorded. Thank you for helping keep these drawing
          references accurate.
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-name" className="text-sm font-bold text-ink">
          Your name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          disabled={!isInteractive || isSending}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className="min-h-11 rounded-button border border-border bg-surface px-3.5 text-base text-ink disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-ink"
        />
        {errors.name && (
          <p id="contact-name-error" className="text-xs font-semibold text-ink">
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-email" className="text-sm font-bold text-ink">
          Reply email address
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          disabled={!isInteractive || isSending}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className="min-h-11 rounded-button border border-border bg-surface px-3.5 text-base text-ink disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-ink"
        />
        {errors.email && (
          <p id="contact-email-error" className="text-xs font-semibold text-ink">
            {errors.email}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="contact-drawing-id"
          className="text-sm font-bold text-ink"
        >
          Drawing ID (optional)
        </label>
        <input
          id="contact-drawing-id"
          name="drawingId"
          type="text"
          disabled={!isInteractive || isSending}
          value={drawingId}
          onChange={(e) => setDrawingId(e.target.value)}
          aria-invalid={Boolean(errors.drawingId)}
          aria-describedby={
            errors.drawingId ? "contact-drawing-id-error" : undefined
          }
          className="min-h-11 rounded-button border border-border bg-surface px-3.5 text-base text-ink disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-ink"
        />
        {errors.drawingId && (
          <p
            id="contact-drawing-id-error"
            className="text-xs font-semibold text-ink"
          >
            {errors.drawingId}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-message" className="text-sm font-bold text-ink">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          disabled={!isInteractive || isSending}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          className="rounded-button border border-border bg-surface px-3.5 py-2.5 text-base text-ink disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-ink"
        />
        {errors.message && (
          <p
            id="contact-message-error"
            className="text-xs font-semibold text-ink"
          >
            {errors.message}
          </p>
        )}
      </div>

      <div>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!isInteractive}
          loading={isSending}
        >
          {isInteractive ? "Send Message" : "Messaging Unavailable"}
        </Button>
      </div>
    </form>
  );
}
