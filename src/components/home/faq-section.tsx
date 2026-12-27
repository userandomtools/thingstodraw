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
  const easyHref = isRouteIdLinkEnabled("easy-things-to-draw", contentMode)
    ? getRouteDefinition("easy-things-to-draw").path
    : "#easy-drawings";
  const coolHref = isRouteIdLinkEnabled("cool-things-to-draw", contentMode)
    ? getRouteDefinition("cool-things-to-draw").path
    : "#collections";
  const boredHref = isRouteIdLinkEnabled(
    "things-to-draw-when-bored",
    contentMode,
  )
    ? getRouteDefinition("things-to-draw-when-bored").path
    : "#collections";
  const promptHref = isRouteIdLinkEnabled(
    "drawing-prompt-generator",
    contentMode,
  )
    ? getRouteDefinition("drawing-prompt-generator").path
    : "/random-things-to-draw";
  const shapesHref = isRouteIdLinkEnabled("drawing-with-shapes", contentMode)
    ? getRouteDefinition("drawing-with-shapes").path
    : "#how-it-starts";

  const entries: readonly FaqEntry[] = [
    {
      question: "What should I draw when I have no ideas?",
      answer:
        "Pick an everyday object within reach, like a mug or pencil, and sketch it from above and from the side. If you still want a fresh start, roll one illustrated subject with starting shapes.",
      link: {
        label: "Open the random drawing generator",
        href: "/random-things-to-draw",
      },
    },
    {
      question: "What are some easy things to draw for beginners?",
      answer:
        "Start with recognizable silhouettes built from one or two curves: a smiling strawberry, a spotted mushroom, a ringed planet, or a curled tabby cat.",
      link: { label: "Browse Easy Things to Draw", href: easyHref },
    },
    {
      question: "What are some interesting things to sketch?",
      answer:
        "Try a planet with tilted rings wrapping behind the sphere, a pocket dragon tucked sideways, or a folded paper airplane with a looped motion trail.",
      link: { label: "Explore Cool Things to Draw", href: coolHref },
    },
    {
      question: "What is some fun stuff to draw when I’m bored?",
      answer:
        "Draw a friendly ghost with three different moods, turn a daisy teacup into a tiny house, or doodle a paper airplane racing across the corner of your page.",
      link: { label: "See Things to Draw When Bored", href: boredHref },
    },
    {
      question: "How do I choose a random drawing idea?",
      answer:
        "Hit Roll a Drawing for an instant pick, or narrow your options by subject, difficulty, style, or mood before rolling. You can also combine a subject, setting, and twist into a scene.",
      link: {
        label:
          promptHref === "/drawing-prompt-generator"
            ? "Try the Drawing Prompt Generator"
            : "Open the random drawing generator",
        href: promptHref,
      },
    },
    {
      question: "What can I draw with simple shapes?",
      answer:
        "Two overlapping ovals make a sleeping cat, a rounded triangle makes a strawberry, and a circle crossed by a tilted oval forms a ringed planet before you add details.",
      link: {
        label:
          shapesHref === "#how-it-starts"
            ? "See How It Starts with Ringed Planet"
            : "Read Drawing With Basic Shapes",
        href: shapesHref,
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
