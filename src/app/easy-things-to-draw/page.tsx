import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, Eraser, Lightbulb } from "lucide-react";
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
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import { buildEasyShapeGroups } from "@/lib/easy-groups";
import {
  buildRouteMetadata,
  getCanonicalUrl,
  getRouteDefinition,
  isHrefEnabled,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";

const ACTIVE_MODE = resolveContentMode();
const PAGE_URL = getCanonicalUrl(getRouteDefinition("easy-things-to-draw"));
const PAGE_TITLE = "Easy Things to Draw – Simple Drawing Ideas for Beginners";
const PAGE_DESCRIPTION =
  "Choose a drawing by its first shape. Start with a single line, join two circles or try an easy overlap.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("easy-things-to-draw", ACTIVE_MODE),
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
      name: "Easy Things to Draw",
      item: PAGE_URL,
    },
  ],
};

const BEGINNER_TIPS = [
  {
    title: "Sketch light guide lines first",
    body: "Block out ovals, boxes, or triangles lightly before pressing harder on the outline you want to keep.",
  },
  {
    title: "Erase the hidden overlap line",
    body: "When a cat head meets its body oval, a ring wraps a planet, or two circles form a pear, erase the inner arc tucked behind the front shape so the forms join cleanly.",
  },
  {
    title: "Practice slightly bigger than usual",
    body: "Palm-sized sketches give your wrist room to keep curves like a ghost hem, pencil barrel, or rounded berry smooth.",
  },
] as const;

const EASY_FAQS = [
  {
    question: "What can I draw with just a circle?",
    answer:
      "A single circle starts a ringed planet, a sleepy cat head, a spotted mushroom cap, a berry body, or the top dome of a turtle shell. Add one curved line or two small dots to turn the plain circle into a finished sketch.",
  },
  {
    question: "What are the easiest things to draw for complete beginners?",
    answer:
      "Start with one-outline subjects such as a happy ghost contour, then try two-shape overlaps like a smiling strawberry, ringed planet, pear, or short yellow pencil.",
  },
  {
    question: "Which line should I erase when two shapes meet?",
    answer:
      "Keep the outline of the shape closer to you and erase the overlapping segment tucked behind it. On a pear, remove the seam between the small top circle and larger base; on a ringed planet, erase the back arc hidden by the sphere.",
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
    title: "Roll Easy",
    description: "Open the random drawing generator with Easy preselected.",
    href: "/random-things-to-draw#preset=easy",
    tone: "mint",
  },
  {
    title: "Objects to Draw",
    description: "Everyday shapes, cup angles, and silhouette-to-detail comparisons.",
    href: "/objects-to-draw",
    tone: "yellow",
  },
  {
    title: "How to Draw a Moon",
    description: "Use two circles to sketch a crescent and full moon craters.",
    href: "/guides/how-to-draw-a-moon",
    tone: "lavender",
  },
  {
    title: "Drawing With Basic Shapes",
    description: "Build a cat, plane, and mushroom from familiar shapes.",
    href: "/guides/drawing-with-shapes",
    tone: "mint",
  },
  {
    title: "Hard Things to Draw",
    description: "Ready to stretch? Compare simple starts with hard finishes.",
    href: "/hard-things-to-draw",
    tone: "coral",
  },
];

function formatShapeBadge(shape: string): string {
  return shape
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function EasyThingsToDrawPage() {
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

  const shapesById = new Map<string, readonly string[]>(
    rawDrawings.map((d) => [d.id, d.startingShapes]),
  );
  const easyCards = drawingCards.filter((d) => d.difficulty === "easy");
  const byId = new Map(easyCards.map((c) => [c.id, c]));
  const featured = byId.get("sleepy-tabby-cat") ?? easyCards[0];
  const featuredShapes = featured ? shapesById.get(featured.id) ?? [] : [];

  const { groups, coverage } = buildEasyShapeGroups(drawingCards, shapesById);

  const enabledRelatedLinks = RELATED_LINKS.filter((item) => {
    const basePath = item.href.split("#")[0] || "/";
    return isHrefEnabled(basePath, mode);
  });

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
            id="easy-intro"
            className="border-b border-border bg-mint/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Easy Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                {coverage.totalEasy > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="mint" size="sm">
                      {coverage.totalEasy} easy{" "}
                      {coverage.totalEasy === 1 ? "sketch" : "sketches"} across{" "}
                      {coverage.categoryCount}{" "}
                      {coverage.categoryCount === 1 ? "subject" : "subjects"}
                    </Badge>
                  </div>
                )}
                <h1 className="font-display font-extrabold text-ink">
                  Easy Things to Draw
                </h1>
                <p className="max-w-[58ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Choose a simple drawing idea by its first shape. Start with a
                  single flowing line, join two circles, or try an easy overlap.
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-extrabold">
                  <Link
                    href="/random-things-to-draw#preset=easy"
                    className="inline-flex min-h-9 items-center gap-1.5 text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    <span>Roll an Easy drawing</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/#how-it-starts"
                    className="inline-flex min-h-9 items-center gap-1.5 text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>See the shape guide</span>
                  </Link>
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
                    <Badge variant="mint" size="sm" className="w-fit">
                      Featured Starter
                    </Badge>
                    <h2 className="font-display text-2xl font-extrabold text-ink">
                      {featured.title}
                    </h2>
                    <p className="text-base leading-6 text-ink-secondary">
                      {featured.startingTip}
                    </p>
                    <p className="flex items-start gap-2 text-sm leading-5 font-medium text-ink">
                      <Eraser
                        className="mt-0.5 size-4 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                      <span>
                        When the smaller head circle overlaps the larger body
                        oval, erase the inner curved seam inside the head before
                        adding ears and stripes.
                      </span>
                    </p>
                    {featuredShapes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {featuredShapes.map((shape) => (
                          <Badge key={shape} variant="yellow" size="sm">
                            {formatShapeBadge(shape)}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Container>
          </section>

          {groups.length > 0 && (
            <section
              aria-label="Easy drawings by starting shape"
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
            id="filter-easy"
            aria-labelledby="filter-easy-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="filter-easy-heading"
                title="Filter All Easy Drawings"
                description="Your Easy scope stays locked even when you clear other filters."
              />
              <FilteredDrawingGallery
                drawings={drawingCards}
                categories={categories}
                fixedScope={{ difficulty: "easy" }}
                requireVerifiedTime={mode === "public"}
              />
            </Container>
          </section>

          <section
            id="beginner-tips"
            aria-labelledby="beginner-tips-heading"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="beginner-tips-heading"
                title="Beginner Drawing Tips"
              />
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
                    <p className="text-sm leading-6 text-ink-secondary">
                      {tip.body}
                    </p>
                  </div>
                ))}
              </div>
            </Container>
          </section>

          <section
            id="easy-faqs"
            aria-labelledby="easy-faqs-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="easy-faqs-heading"
                title="Beginner Drawing FAQs"
              />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {EASY_FAQS.map((item) => (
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

          {enabledRelatedLinks.length > 0 && (
            <section
              id="related-collections"
              aria-labelledby="related-collections-heading"
              className="border-t border-border py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-5">
                <SectionHeading
                  level={2}
                  id="related-collections-heading"
                  title="Related Collections"
                />
                <CollectionLinksRow links={enabledRelatedLinks} />
              </Container>
            </section>
          )}
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
