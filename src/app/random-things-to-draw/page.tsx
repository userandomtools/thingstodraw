import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { FilteredDrawingGallery } from "@/components/drawings/filtered-drawing-gallery";
import { ExpandedGenerator } from "@/components/generator/expanded-generator";
import {
  FiveMinuteChallenge,
  type FiveMinuteChallengeItem,
} from "@/components/home/five-minute-challenge";
import { AppShell } from "@/components/layout/app-shell";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getEnabledCategories } from "@/lib/categories";
import { getAllChallenges } from "@/lib/challenges";
import {
  getHomepageSeedDrawings,
  toPublicDrawingCard,
  toPublicDrawingDetail,
} from "@/lib/drawings";
import type { PublicDrawingCard } from "@/types/content";

const PAGE_URL = "https://thingstodrawtoday.com/random-things-to-draw";
const PAGE_TITLE = "Random Things to Draw – Roll a Drawing Idea";
const PAGE_DESCRIPTION =
  "Roll an illustrated drawing prompt, choose a subject or difficulty, and discover your next sketch with a simple starting tip.";

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: "Things to Draw Today",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/branding/og-image.png",
        width: 1200,
        height: 630,
        alt: "Random Things to Draw illustrated prompt generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/images/branding/og-image.png"],
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://thingstodrawtoday.com/",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Random Things to Draw",
      item: PAGE_URL,
    },
  ],
};

const GENERATOR_FAQS = [
  {
    question: "How does this random drawing idea generator work?",
    answer:
      "Every roll pulls from the local Things to Draw Today catalog using a shuffled bag, so you cycle through every matching prompt before seeing a repeat. No external AI service or sign-in is needed.",
  },
  {
    question: "Can I get random cute things to draw?",
    answer:
      "Yes. Choose Cozy or Playful under Mood, or narrow by Animals, Food, or Fantasy to roll random cute things to draw with rounded, beginner-friendly shapes.",
  },
  {
    question: "What if I want random things to sketch in a few minutes?",
    answer:
      "Pick a Time chip such as 5 min before rolling, or press Surprise Me to break out of your active filters without losing your saved selections.",
  },
  {
    question: "Does rolling create a new web page for each result?",
    answer:
      "No. Results update right here on the page, and you can tap the heart icon on any prompt you like to keep it saved on this device.",
  },
] as const;

export default function RandomThingsToDrawPage() {
  const categories = getEnabledCategories();
  const rawDrawings = getHomepageSeedDrawings();
  const rawChallenges = getAllChallenges();

  const drawingDetails = rawDrawings.map(toPublicDrawingDetail);
  const drawingCards = rawDrawings.map(toPublicDrawingCard);
  const cardById = new Map<string, PublicDrawingCard>(
    drawingCards.map((card) => [card.id, card]),
  );

  const categoryNames = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  ) as Record<string, string>;

  const defaultDrawingId =
    rawDrawings.find((d) => d.id === "ringed-planet")?.id ??
    rawDrawings[0]?.id ??
    "";

  const challengeItems: FiveMinuteChallengeItem[] = rawChallenges
    .map((challenge) => {
      const drawing = cardById.get(challenge.drawingId);
      if (!drawing) return null;
      return { challenge, drawing };
    })
    .filter((item): item is FiveMinuteChallengeItem => item !== null);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(BREADCRUMB_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />

      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-50 rounded-button bg-ink px-4 py-2.5 text-sm font-bold text-paper shadow-card focus:not-sr-only focus:outline-2 focus:outline-offset-2 focus:outline-yellow"
      >
        Skip to main content
      </a>

      <AppShell
        drawings={drawingDetails}
        categories={categories}
        categoryNames={categoryNames}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          {/* 1–3. Breadcrumbs, H1, and Expanded Generator */}
          <section
            aria-labelledby="random-page-heading"
            className="border-b border-border bg-mint/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-6">
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-secondary sm:text-sm">
                  <li>
                    <Link
                      href="/"
                      className="underline-offset-4 [@media(hover:hover)]:hover:text-teal [@media(hover:hover)]:hover:underline"
                    >
                      Home
                    </Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="size-3.5" />
                  </li>
                  <li aria-current="page" className="text-ink">
                    Random Things to Draw
                  </li>
                </ol>
              </nav>

              <div className="flex flex-col gap-2">
                <h1
                  id="random-page-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Random Things to Draw
                </h1>
                <p className="max-w-[54ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Roll an illustrated prompt, filter by mood or subject, and
                  start sketching with clear starting shapes.
                </p>
              </div>

              <ExpandedGenerator
                drawings={drawingDetails}
                categories={categories}
                defaultDrawingId={defaultDrawingId}
              />
            </Container>
          </section>

          {/* 4. Illustrated drawing examples (static SSR HTML + reusable filter gallery) */}
          <section
            aria-labelledby="examples-heading"
            className="py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="examples-heading"
                title="Illustrated Drawing Examples"
                description="Browse every prompt in the pool, narrow by style or mood, or save favorites to this device."
              />

              <FilteredDrawingGallery
                drawings={drawingCards}
                categories={categories}
                pageSize={8}
              />
            </Container>
          </section>

          {/* 5. Creative combination challenges */}
          {challengeItems.length > 0 && (
            <div className="border-t border-border bg-paper-muted/45">
              <FiveMinuteChallenge items={challengeItems} />
            </div>
          )}

          {/* 6. How the generator works */}
          <section
            aria-labelledby="how-generator-works-heading"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-4">
              <SectionHeading
                level={2}
                id="how-generator-works-heading"
                title="How the Random Drawing Generator Works"
              />
              <div className="flex flex-col gap-3 text-base leading-7 text-ink-secondary">
                <p>
                  When you ask yourself what should I draw, choosing from a long
                  list can stall momentum. This random drawing idea generator
                  picks one illustrated subject at a time, pairs it with basic
                  starting shapes, and keeps the previous results one click
                  away.
                </p>
                <p>
                  Combine filters to find random drawing prompts that match your
                  sketchbook mood, from quick objects and space scenes to random
                  cute things to draw. Each roll runs through a shuffled pool so
                  you see fresh random things to sketch without repeating the
                  previous card immediately.
                </p>
              </div>
            </Container>
          </section>

          {/* 7. Useful generator questions */}
          <section
            aria-labelledby="generator-faq-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="generator-faq-heading"
                title="Questions About the Generator"
              />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {GENERATOR_FAQS.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base leading-6 font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden [@media(hover:hover)]:hover:bg-paper/60">
                      <span>{item.question}</span>
                      <ChevronDown
                        className="size-5 shrink-0 text-teal transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary sm:text-base">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

          {/* 8. Related drawing collections */}
          <section
            aria-labelledby="related-collections-heading"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="related-collections-heading"
                title="Related Drawing Collections"
                description="Prefer browsing by theme instead of rolling?"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Link
                  href="/easy-things-to-draw"
                  className="flex items-center justify-between gap-3 rounded-card-lg border border-border bg-mint/55 p-5 shadow-subtle transition-[border-color,box-shadow] [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card"
                >
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-ink">
                      Easy Things to Draw
                    </h3>
                    <p className="text-sm text-ink-secondary">
                      Simple shapes and a few relaxed lines for beginners.
                    </p>
                  </div>
                  <ArrowRight
                    className="size-5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/cute-things-to-draw"
                  className="flex items-center justify-between gap-3 rounded-card-lg border border-border bg-coral/35 p-5 shadow-subtle transition-[border-color,box-shadow] [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card"
                >
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-ink">
                      Cute Things to Draw
                    </h3>
                    <p className="text-sm text-ink-secondary">
                      Rounded silhouettes, smiling food, and cozy doodles.
                    </p>
                  </div>
                  <ArrowRight
                    className="size-5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
