import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { CuteExpressionComparison } from "@/components/guides/cute-expression-comparison";
import {
  CollectionLinksRow,
  type RelatedCollectionLink,
} from "@/components/home/collection-links-row";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getEnabledCategories } from "@/lib/categories";
import {
  getHomepageSeedDrawings,
  toPublicDrawingCard,
  toPublicDrawingDetail,
} from "@/lib/drawings";

const PAGE_URL = "https://thingstodrawtoday.com/cute-things-to-draw";
const PAGE_TITLE = "Cute Things to Draw – Adorable Doodles and Drawing Ideas";
const PAGE_DESCRIPTION =
  "Browse cute drawing ideas with rounded shapes, friendly faces, and cozy details, plus a quick expression comparison to soften any sketch.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: "Things to Draw Today",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/images/branding/og-image.png", width: 1200, height: 630 }],
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://thingstodrawtoday.com/" },
    { "@type": "ListItem", position: 2, name: "Cute Things to Draw", item: PAGE_URL },
  ],
};

const CUTE_FAQS = [
  {
    question: "How do I make an ordinary doodle look cute?",
    answer:
      "Round off sharp corners, lower and widen the eyes slightly below the center line, and add small blush ovals beside a simple mouth.",
  },
  {
    question: "Can objects and food look cute too?",
    answer:
      "Yes. A smiling strawberry or a floral teacup reads friendly as soon as you simplify the outline and add expressive little details.",
  },
  {
    question: "How many cute drawings are in this draft collection?",
    answer:
      "Five approved cute illustrations are displayed while additional reviewed cute animals, snacks, and mini doodles are prepared toward the 12+ target.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "How to Draw Cute Things",
    description: "Step-by-step strawberry tutorial teaching cute proportions.",
    href: "/how-to-draw-cute-things",
    tone: "yellow",
  },
  {
    title: "Easy Things to Draw",
    description: "Beginner-friendly ideas organized by simple shapes.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
  {
    title: "Fun Things to Draw",
    description: "Playful mashups, games, and character prompts.",
    href: "/fun-things-to-draw",
    tone: "lavender",
  },
];

export default function CuteThingsToDrawPage() {
  const categories = getEnabledCategories();
  const rawDrawings = getHomepageSeedDrawings();
  const drawingDetails = rawDrawings.map(toPublicDrawingDetail);
  const drawingCards = rawDrawings.map(toPublicDrawingCard);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const byId = new Map(drawingCards.map((c) => [c.id, c]));
  const featured = byId.get("smiling-strawberry") ?? drawingCards[0];
  const animals = ["sleepy-tabby-cat"].map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const objects = ["daisy-teacup"].map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const fantasy = ["happy-ghost", "pocket-dragon"].map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));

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
        className="sr-only fixed top-3 left-3 z-50 rounded-button bg-ink px-4 py-2.5 text-sm font-bold text-paper focus:not-sr-only"
      >
        Skip to main content
      </a>

      <AppShell
        drawings={drawingDetails}
        categories={categories}
        categoryNames={categoryNames}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          <section className="border-b border-border bg-coral/25 py-6 sm:py-10">
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Cute Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                <Badge variant="yellow" size="sm" className="w-fit">
                  Draft Collection (5 of 12+ target)
                </Badge>
                <h1 className="font-display font-extrabold text-ink">
                  Cute Things to Draw
                </h1>
                <p className="max-w-[54ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Small cute doodles, smiling food, cozy pets, and expressive
                  mini creatures built from soft rounded shapes.
                </p>
              </div>

              {featured && (
                <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-ink/10 bg-surface p-5 shadow-card md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:p-6">
                  <DrawingImage
                    image={featured.image}
                    variant="generator-reference"
                    preload
                    fetchPriority="high"
                    className="mx-auto max-w-[260px] rounded-card border border-border/70 p-3"
                  />
                  <div className="flex flex-col gap-3">
                    <Badge variant="coral" size="sm" className="w-fit">
                      Featured Cute Food
                    </Badge>
                    <h2 className="font-display text-2xl font-extrabold text-ink">
                      {featured.title}
                    </h2>
                    <p className="text-base leading-6 text-ink-secondary">
                      {featured.description}
                    </p>
                    <Link
                      href="/how-to-draw-cute-things"
                      className="inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      <span>Follow the 4-step strawberry lesson</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              )}
            </Container>
          </section>

          <section className="py-[var(--section-space)]">
            <Container className="flex flex-col gap-10">
              {animals.length > 0 && (
                <div className="flex flex-col gap-4">
                  <SectionHeading
                    level={2}
                    title="Cute Animals"
                    description="Cozy sleeping poses and rounded ears keep pet sketches approachable."
                  />
                  <InteractiveDrawingGrid drawings={animals} categoryNames={categoryNames} />
                </div>
              )}

              {objects.length > 0 && (
                <div className="flex flex-col gap-4">
                  <SectionHeading
                    level={2}
                    title="Cute Everyday Objects"
                    description="Pair simple household silhouettes with flowers or tiny steam curls."
                  />
                  <InteractiveDrawingGrid drawings={objects} categoryNames={categoryNames} />
                </div>
              )}

              {fantasy.length > 0 && (
                <div className="flex flex-col gap-4">
                  <SectionHeading
                    level={2}
                    title="Cute Fantasy Creatures"
                    description="Stubby wings, wavy edges, and soft cheek marks keep mythical characters friendly."
                  />
                  <InteractiveDrawingGrid drawings={fantasy} categoryNames={categoryNames} />
                </div>
              )}
            </Container>
          </section>

          <section className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]">
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                title="How Expression Changes the Same Shape"
                description="Watch how moving eye height, spacing, and blush ovals transforms one rounded outline."
              />
              <CuteExpressionComparison />
              <div>
                <Link
                  href="/how-to-draw-cute-things"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                >
                  <span>Open the full How to Draw Cute Things lesson</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </Container>
          </section>

          <section className="border-t border-border py-[var(--section-space)]">
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading level={2} title="Cute Drawing FAQs" />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {CUTE_FAQS.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <ChevronDown className="size-5 shrink-0 text-teal transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary">{item.answer}</p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

          <section className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]">
            <Container className="flex flex-col gap-5">
              <SectionHeading level={2} title="Related Collections" />
              <CollectionLinksRow links={RELATED_LINKS} />
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
