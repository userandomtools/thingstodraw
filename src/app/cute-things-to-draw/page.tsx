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
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import { buildCuteGroups } from "@/lib/cute-groups";
import {
  buildRouteMetadata,
  getCanonicalUrl,
  getRouteDefinition,
  isHrefEnabled,
  isRouteIdLinkEnabled,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";

const ACTIVE_MODE = resolveContentMode();
const PAGE_URL = getCanonicalUrl(getRouteDefinition("cute-things-to-draw"));
const PAGE_TITLE = "Cute Things to Draw – Animals, Food & Tiny Doodles";
const PAGE_DESCRIPTION =
  "Pick a small animal, smiling snack or friendly object. Try changing the eyes to give it a new expression.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("cute-things-to-draw", ACTIVE_MODE),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/images/branding/og-image.png", width: 1200, height: 630 }],
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    {
      "@type": "ListItem",
      position: 2,
      name: "Cute Things to Draw",
      item: PAGE_URL,
    },
  ],
};

const CUTE_FAQS = [
  {
    question: "How can I make a small sketch look cute?",
    answer:
      "Try this thirty-second eye and cheek exercise: draw the exact same rounded bean three times with a faint midline. Put the eyes on the midline first, then drop them slightly below the midline and space them wider on the second bean, and finally add two soft oval blush marks just outside each eye on the third.",
  },
  {
    question: "Can everyday objects look cute without adding eyes?",
    answer:
      "Yes. Softening corners, rounding handles, and adding one small detail like a daisy or steam curl gives a teacup or pencil a friendly feel even without a face.",
  },
  {
    question: "Where can I practice step-by-step cute proportions?",
    answer:
      "Open How to Draw Cute Things for the four-step smiling strawberry lesson, where every stage builds on the same rounded berry outline.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "How to Draw Cute Things",
    description: "Follow the separate four-step strawberry lesson.",
    href: "/how-to-draw-cute-things",
    tone: "yellow",
  },
  {
    title: "Animals to Draw",
    description: "Pets, garden visitors, birds, and wildlife shape studies.",
    href: "/animals-to-draw",
    tone: "mint",
  },
  {
    title: "Food Drawing Ideas",
    description: "Fruit wedges, nested-oval doughnuts, snacks, and drinks.",
    href: "/food-drawing-ideas",
    tone: "coral",
  },
  {
    title: "Easy Things to Draw",
    description: "Beginner-friendly ideas organized by starting shape.",
    href: "/easy-things-to-draw",
    tone: "lavender",
  },
  {
    title: "Fun Things to Draw",
    description: "Playful mashups, games, and character prompts.",
    href: "/fun-things-to-draw",
    tone: "lavender",
  },
];

export default function CuteThingsToDrawPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const drawingCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const { groups, coverage } = buildCuteGroups(drawingCards);
  const byId = new Map(drawingCards.map((c) => [c.id, c]));
  const featured =
    byId.get("smiling-strawberry") ?? groups[0]?.drawings[0] ?? null;

  const showGuideLink = isRouteIdLinkEnabled("how-to-draw-cute-things", mode);
  const showEasyLink = isRouteIdLinkEnabled("easy-things-to-draw", mode);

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
        catalogIndex={catalogIndex}
        categories={categories}
        categoryNames={categoryNames}
        contentMode={mode}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          <section
            id="cute-intro"
            className="border-b border-border bg-coral/25 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Cute Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                {coverage.totalCute > 0 && (
                  <Badge variant="coral" size="sm" className="w-fit">
                    {coverage.totalCute} cute{" "}
                    {coverage.totalCute === 1 ? "sketch" : "sketches"} across{" "}
                    {coverage.categoryCount}{" "}
                    {coverage.categoryCount === 1 ? "subject" : "subjects"}
                  </Badge>
                )}
                <h1 className="font-display font-extrabold text-ink">
                  Cute Things to Draw
                </h1>
                <p className="max-w-[54ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Pick a small animal, smiling snack, or friendly object. Try
                  changing eye height and spacing to give the same outline a new
                  expression.
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-extrabold">
                  {showGuideLink && (
                    <Link
                      href="/how-to-draw-cute-things"
                      className="inline-flex min-h-9 items-center gap-1.5 text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      <span>Read the strawberry lesson</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  )}
                  {showEasyLink && (
                    <Link
                      href="/easy-things-to-draw"
                      className="inline-flex min-h-9 items-center gap-1.5 text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      <span>Browse Easy Things to Draw</span>
                    </Link>
                  )}
                </div>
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
                      Featured Pick
                    </Badge>
                    <h2 className="font-display text-2xl font-extrabold text-ink">
                      {featured.title}
                    </h2>
                    <p className="text-base leading-6 text-ink-secondary">
                      {featured.description}
                    </p>
                    {showGuideLink && featured.id === "smiling-strawberry" && (
                      <Link
                        href="/how-to-draw-cute-things"
                        className="inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                      >
                        <span>Follow the 4-step strawberry lesson</span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </Container>
          </section>

          {groups.length > 0 && (
            <section
              aria-label="Cute drawings by group"
              className="py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-10">
                {groups.map((group) => (
                  <div
                    key={group.id}
                    id={group.id}
                    className="flex flex-col gap-4"
                  >
                    <SectionHeading
                      level={2}
                      id={`${group.id}-heading`}
                      title={group.title}
                      description={group.description}
                    />
                    <InteractiveDrawingGrid
                      drawings={group.drawings}
                      categoryNames={categoryNames}
                    />
                  </div>
                ))}
              </Container>
            </section>
          )}

          <section
            id="expression-comparison"
            aria-labelledby="expression-comparison-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="expression-comparison-heading"
                title="Same Silhouette, Different Expressions"
                description="Notice how lowering and widening the eyes across the faint dashed midline softens the exact same rounded shape."
              />
              <CuteExpressionComparison />
              {showGuideLink && (
                <div>
                  <Link
                    href="/how-to-draw-cute-things"
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    <span>Open the full How to Draw Cute Things lesson</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </Container>
          </section>

          <section
            id="cute-faqs"
            aria-labelledby="cute-faqs-heading"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="cute-faqs-heading"
                title="Cute Drawing FAQs"
              />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {CUTE_FAQS.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <ChevronDown
                        className="size-5 shrink-0 text-teal transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

          <section
            id="related-collections"
            aria-labelledby="related-collections-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="related-collections-heading"
                title="Related Collections"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
