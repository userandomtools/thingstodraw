import { ChevronDown } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

interface FaqEntry {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

const FAQ_ENTRIES: readonly FaqEntry[] = [
  {
    question: "What should I draw when I’m bored?",
    answer:
      "Start with something small you can finish in one corner of a page, like a paper airplane, a short pencil, or a friendly ghost. If you want a fresh pick right away, press Roll a Drawing above.",
    link: { label: "Browse quick boredom ideas", href: "#collections" },
  },
  {
    question: "What are some easy things to draw for beginners?",
    answer:
      "Subjects built from one or two basic shapes are easiest to finish cleanly: a strawberry, a ringed planet, a spotted mushroom, or a curled tabby cat.",
    link: { label: "Jump to Easy Things to Draw", href: "#easy-drawings" },
  },
  {
    question: "How can I make a drawing look cute?",
    answer:
      "Keep facial features low and slightly wide, round off sharp corners, and add just one small detail such as soft cheek marks or a gentle smile.",
    link: { label: "Read the quick mini lesson", href: "#guides" },
  },
  {
    question: "How do I choose a random drawing idea?",
    answer:
      "Use the Roll a Drawing button in the hero without setting any options, or open Filters to narrow by subject, difficulty, style, mood, or time before rolling again.",
    link: { label: "Try the generator", href: "#generator" },
  },
  {
    question: "What can I draw in five minutes?",
    answer:
      "Try a quick twist on an everyday object, like turning a teacup into a tiny house or sketching a mushroom with a counter window. One clear silhouette is plenty.",
    link: { label: "Try a Five-Minute Challenge", href: "#challenge" },
  },
];

/**
 * Accessible server-rendered FAQ using native `<details>`/`<summary>`.
 * Intentionally omits FAQ structured data markup.
 */
export function FaqSection() {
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
          {FAQ_ENTRIES.map((entry) => (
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
                    <a
                      href={entry.link.href}
                      className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      {entry.link.label}
                    </a>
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
