import type { Metadata } from "next";
import { ChevronDown, Lightbulb } from "lucide-react";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { FilteredDrawingGallery } from "@/components/drawings/filtered-drawing-gallery";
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

const PAGE_URL = "https://thingstodrawtoday.com/easy-things-to-draw";
const PAGE_TITLE = "Easy Things to Draw – Simple Drawing Ideas for Beginners";
const PAGE_DESCRIPTION =
  "Start with simple shapes and beginner drawing ideas organized from one-outline doodles to circles, ovals, triangles, and everyday objects.";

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
    { "@type": "ListItem", position: 2, name: "Easy Things to Draw", item: PAGE_URL },
  ],
};

const BEGINNER_TIPS = [
  {
    title: "Sketch light guide lines first",
    body: "Start with loose ovals, boxes, or triangles before pressing harder on the final outline.",
  },
  {
    title: "Keep details to three or four",
    body: "A recognizable silhouette beats heavy shading. Add just enough stripes, dots, or facial marks to read clearly.",
  },
  {
    title: "Practice slightly bigger than usual",
    body: "Tiny doodles hide mistakes, but drawing palm-sized makes rounded curves much easier to control.",
  },
] as const;

const EASY_FAQS = [
  {
    question: "What are the easiest things to draw for complete beginners?",
    answer:
      "Start with one-outline subjects such as a happy ghost, then try two-shape drawings like a smiling strawberry, ringed planet, or spotted mushroom.",
  },
  {
    question: "Which basic shapes help most when starting a sketch?",
    answer:
      "Circles, ovals, triangles, and simple rectangles cover almost every beginner drawing idea on this page, from sleepy cats to paper airplanes.",
  },
  {
    question: "Why is this collection marked as a draft preview?",
    answer:
      "We currently have 7 easy draft examples illustrated and verified. Additional reviewed beginner drawings will be added before publishing this collection for search indexing.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Cute Things to Draw",
    description: "Rounded characters, smiling treats, and cozy expressions.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "How to Draw Cute Things",
    description: "Follow a strawberry tutorial in four consistent steps.",
    href: "/how-to-draw-cute-things",
    tone: "yellow",
  },
  {
    title: "Random Things to Draw",
    description: "Roll a prompt when you cannot pick your next sketch.",
    href: "/random-things-to-draw",
    tone: "mint",
  },
];

export default function EasyThingsToDrawPage() {
  const categories = getEnabledCategories();
  const rawDrawings = getHomepageSeedDrawings();
  const drawingDetails = rawDrawings.map(toPublicDrawingDetail);
  const drawingCards = rawDrawings.map(toPublicDrawingCard);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const easyCards = drawingCards.filter((d) => d.difficulty === "easy");
  const byId = new Map(easyCards.map((c) => [c.id, c]));

  const featured = byId.get("sleepy-tabby-cat") ?? easyCards[0];
  const oneOutline = ["happy-ghost"].map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const circlesOvals = ["ringed-planet", "spotted-mushroom"].map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const trianglesRects = ["paper-airplane", "short-yellow-pencil"].map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const easyFood = ["smiling-strawberry"].map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));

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
          <section className="border-b border-border bg-mint/35 py-6 sm:py-10">
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Easy Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="yellow" size="sm">
                    Draft Collection (7 of 12+ target)
                  </Badge>
                </div>
                <h1 className="font-display font-extrabold text-ink">
                  Easy Things to Draw
                </h1>
                <p className="max-w-[58ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Pick simple things to draw grouped by the basic shapes you
                  already know, from one curved outline to circles, triangles,
                  and everyday objects.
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
                    <Badge variant="mint" size="sm" className="w-fit">
                      Featured Starter
                    </Badge>
                    <h2 className="font-display text-2xl font-extrabold text-ink">
                      {featured.title}
                    </h2>
                    <p className="text-base leading-6 text-ink-secondary">
                      {featured.startingTip}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="yellow" size="sm">Oval</Badge>
                      <Badge variant="yellow" size="sm">Circle</Badge>
                      <Badge variant="yellow" size="sm">Triangle</Badge>
                    </div>
                  </div>
                </div>
              )}
            </Container>
          </section>

          <section className="py-[var(--section-space)]">
            <Container className="flex flex-col gap-10">
              {oneOutline.length > 0 && (
                <div className="flex flex-col gap-4">
                  <SectionHeading
                    level={2}
                    title="One Simple Outline"
                    description="Start with a single flowing contour and add a simple face."
                  />
                  <InteractiveDrawingGrid drawings={oneOutline} categoryNames={categoryNames} />
                </div>
              )}

              {circlesOvals.length > 0 && (
                <div className="flex flex-col gap-4">
                  <SectionHeading
                    level={2}
                    title="Circles and Ovals"
                    description="Combine round shapes for quick space and nature sketches."
                  />
                  <InteractiveDrawingGrid drawings={circlesOvals} categoryNames={categoryNames} />
                </div>
              )}

              {trianglesRects.length > 0 && (
                <div className="flex flex-col gap-4">
                  <SectionHeading
                    level={2}
                    title="Triangles and Rectangles"
                    description="Practice crisp straight edges with everyday objects and gliders."
                  />
                  <InteractiveDrawingGrid drawings={trianglesRects} categoryNames={categoryNames} />
                </div>
              )}

              {easyFood.length > 0 && (
                <div className="flex flex-col gap-4">
                  <SectionHeading
                    level={2}
                    title="Easy Food Drawings"
                    description="Rounded fruit silhouettes with simple leafy crowns and tiny details."
                  />
                  <InteractiveDrawingGrid drawings={easyFood} categoryNames={categoryNames} />
                </div>
              )}
            </Container>
          </section>

          <section className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]">
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                title="Filter All Easy Drawings"
                description="Your Easy scope stays locked even when you clear other filters."
              />
              <FilteredDrawingGallery
                drawings={drawingCards}
                categories={categories}
                fixedScope={{ difficulty: "easy" }}
              />
            </Container>
          </section>

          <section className="border-t border-border py-[var(--section-space)]">
            <Container className="flex flex-col gap-6">
              <SectionHeading level={2} title="Beginner Drawing Tips" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {BEGINNER_TIPS.map((tip) => (
                  <div
                    key={tip.title}
                    className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <Lightbulb className="size-5 text-teal" aria-hidden="true" />
                    <h3 className="font-display text-base font-extrabold text-ink">
                      {tip.title}
                    </h3>
                    <p className="text-sm leading-6 text-ink-secondary">{tip.body}</p>
                  </div>
                ))}
              </div>
            </Container>
          </section>

          <section className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]">
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading level={2} title="Beginner Drawing FAQs" />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {EASY_FAQS.map((item) => (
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

          <section className="border-t border-border py-[var(--section-space)]">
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
