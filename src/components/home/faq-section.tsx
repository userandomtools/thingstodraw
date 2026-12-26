import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { ContentMode } from "@/lib/content-mode";
import {
  getRouteDefinition,
  isRouteIdLinkEnabled,
} from "@/lib/route-registry";

interface FaqEntry {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

export interface FaqSectionProps {
  contentMode?: ContentMode;
}

/**
 * Accessible server-rendered FAQ using native `<details>`/`<summary>`.
 * Intentionally omits FAQ structured data markup. Links route to dedicated
 * pages when enabled in the route registry and fall back to homepage anchors
 * while those routes remain unpublished.
 */
export function FaqSection({ contentMode = "public" }: FaqSectionProps) {
  const boredHref = isRouteIdLinkEnabled(
    "things-to-draw-when-bored",
    contentMode,
  )
    ? getRouteDefinition("things-to-draw-when-bored").path
    : "#collections";

  const entries: readonly FaqEntry[] = [
    {
      question: "What should I draw when I’m bored?",
      answer:
        "Start with something small in one corner of the page: a paper airplane, a short pencil, or a friendly ghost.",
      link: { label: "Browse quick boredom ideas", href: boredHref },
    },
    {
      question: "What’s some good stuff to draw when I have no ideas?",
      answer:
        "Grab a nearby object and sketch it from two angles. Drawing the same cup from above and from the side gets your hand moving right away.",
    },
    {
      question: "What are some easy things to draw for beginners?",
      answer:
        "Start with one or two basic shapes: a strawberry, a ringed planet, a spotted mushroom, or a curled tabby cat.",
      link: { label: "Jump to Easy Things to Draw", href: "#easy-drawings" },
    },
    {
      question: "How can I make a drawing look cute?",
      answer:
        "Place facial features low and slightly wide, round off sharp corners, and add soft cheek marks or a small smile.",
      link: { label: "Read the quick mini lesson", href: "#guides" },
    },
    {
      question: "What should I draw right now?",
      answer:
        "Let the random drawing generator pick one prompt with starting shapes so you can begin without overthinking.",
      link: {
        label: "Open the random drawing generator",
        href: "/random-things-to-draw",
      },
    },
  ];

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-[var(--section-space)]"
    >
      <Container size="narrow" className="flex flex-col gap-6">
        <SectionHeading
          level={2}
          id="faq-heading"
          title="Questions About What to Draw"
        />

        <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
          {entries.map((entry) => (
            <details key={entry.question} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base leading-6 font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden [@media(hover:hover)]:hover:bg-paper/60">
                <span>{entry.question}</span>
                <ChevronDown
                  className="size-5 shrink-0 text-teal transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <div className="flex flex-col gap-2 px-5 pb-5 text-sm leading-6 text-ink-secondary sm:text-base">
                <p>{entry.answer}</p>
                {entry.link && (
                  <p>
                    {entry.link.href.startsWith("/") ? (
                      <Link
                        href={entry.link.href}
                        className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                      >
                        {entry.link.label}
                      </Link>
                    ) : (
                      <a
                        href={entry.link.href}
                        className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                      >
                        {entry.link.label}
                      </a>
                    )}
                  </p>
                )}
              </div>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
