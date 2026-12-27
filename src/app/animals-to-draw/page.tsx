import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CategoryIdeasList } from "@/components/drawings/category-ideas-list";
import { CrawlablePagination } from "@/components/drawings/crawlable-pagination";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import {
  AnimalShapeTrio,
  CurledVsExtendedPose,
} from "@/components/guides/animal-shape-studies";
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
import { buildAnimalGroups } from "@/lib/animals-groups";
import { getEnabledCategories } from "@/lib/categories";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";
import { HUB_PAGE_SIZE, resolvePaginatedSlice } from "@/lib/pagination";
import { getSketchIdeasByCategory } from "@/lib/sketch-ideas";
import {
  buildRouteMetadata,
  getCanonicalUrl,
  getRouteDefinition,
  isHrefEnabled,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";

const ACTIVE_MODE = resolveContentMode();
const PAGE_ROUTE = getRouteDefinition("animals-to-draw");
const PAGE_URL = getCanonicalUrl(PAGE_ROUTE);
const PAGE_TITLE = "Animals to Draw – Pets and Wildlife";
const PAGE_DESCRIPTION =
  "Show a rabbit as two ovals, a turtle as a dome, and a heron balanced over a long leg. Browse illustrated references and try a variation.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("animals-to-draw", ACTIVE_MODE),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/branding/og-image.png",
        width: 1200,
        height: 630,
        alt: "Animals to draw with rabbit, turtle, and heron shape studies",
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
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    {
      "@type": "ListItem",
      position: 2,
      name: "Animals to Draw",
      item: PAGE_URL,
    },
  ],
};

const GROUP_TINTS = {
  mint: "bg-mint/25",
  yellow: "bg-yellow/20",
  lavender: "bg-lavender/30",
  coral: "bg-coral/20",
  neutral: "bg-paper-muted/45",
} as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Cute Things to Draw",
    description: "Rounded creatures, smiling treats, and cozy expressions.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "Easy Things to Draw",
    description: "Beginner shapes organized from single outlines to simple corners.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
  {
    title: "Drawing With Basic Shapes",
    description: "Four-stage oval, triangle, and dome construction exercises.",
    href: "/guides/drawing-with-shapes",
    tone: "yellow",
  },
];

export default function AnimalsToDrawPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const allCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const animalCards = allCards.filter((card) => card.category === "animals");
  const guidedIdeas = getSketchIdeasByCategory("animals");
  const paged = resolvePaginatedSlice(animalCards, 1, {
    basePath: "/animals-to-draw",
    pageSize: HUB_PAGE_SIZE,
  });
  const firstSlice = paged.status === "ok" ? paged.items : [];
  const featuredAnimal = firstSlice[0] ?? null;
  const remainingAnimals = firstSlice.slice(1);
  const grouped = buildAnimalGroups(remainingAnimals);
  const allGroupCount = buildAnimalGroups(firstSlice).coverage.groupCount;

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
        catalogIndex={catalogIndex}
        categories={categories}
        categoryNames={categoryNames}
        contentMode={mode}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          {/* 1. Breadcrumbs, H1, and first drawing BEFORE explanatory copy */}
          <section
            aria-labelledby="animals-heading"
            className="border-b border-border bg-mint/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Animals to Draw" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="mint">
                    {animalCards.length}{" "}
                    {animalCards.length === 1 ? "animal" : "animals"}
                    {allGroupCount > 0 &&
                      ` across ${allGroupCount} ${allGroupCount === 1 ? "group" : "groups"}`}
                  </Badge>
                  <a
                    href="#step-by-step-ideas"
                    className="inline-flex min-h-7 items-center rounded-full border border-border bg-surface px-2.5 text-xs font-bold text-teal transition-colors [@media(hover:hover)]:hover:border-teal [@media(hover:hover)]:hover:text-ink"
                  >
                    {guidedIdeas.length} guided ideas ↓
                  </a>
                </div>
                <h1
                  id="animals-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Animals to Draw
                </h1>
              </div>

              {featuredAnimal ? (
                <div className="grid grid-cols-1 items-center gap-5 rounded-card-lg border border-ink/10 bg-surface p-5 shadow-card sm:p-6 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:gap-7">
                  <div className="mx-auto w-full max-w-[220px] overflow-hidden rounded-card border border-ink/10 bg-surface shadow-subtle">
                    <DrawingImage
                      image={featuredAnimal.image}
                      variant="generator-reference"
                      eager
                      preload
                      fetchPriority="high"
                      className="rounded-none p-3"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col gap-2.5">
                    <Badge variant="yellow" className="self-start">
                      Featured animal
                    </Badge>
                    <h2 className="font-display text-2xl leading-7 font-extrabold text-ink sm:text-3xl sm:leading-9">
                      {featuredAnimal.title}
                    </h2>
                    <p className="max-w-[54ch] text-base leading-6 text-ink-secondary">
                      {featuredAnimal.startingTip}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-card-lg border border-border bg-surface px-6 py-8 text-center">
                  <p className="font-display text-lg font-extrabold text-ink">
                    No published animal references are available yet.
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    New pet and wildlife illustrations are awaiting review
                    before publication.
                  </p>
                </div>
              )}
            </Container>
          </section>

          {/* 2. Dynamic non-empty subject groups (never renders blank H2s) */}
          {grouped.groups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-heading`}
              className={`border-b border-border py-[var(--section-space)] ${GROUP_TINTS[group.tone]}`}
            >
              <Container className="flex flex-col gap-5">
                <SectionHeading
                  level={2}
                  id={`${group.id}-heading`}
                  title={group.heading}
                  description={group.description}
                />
                <InteractiveDrawingGrid
                  drawings={group.drawings}
                  categoryNames={categoryNames}
                />
              </Container>
            </section>
          ))}

          {grouped.unassigned.length > 0 && (
            <section
              id="more-animals"
              aria-labelledby="more-animals-heading"
              className="border-b border-border py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-5">
                <SectionHeading
                  level={2}
                  id="more-animals-heading"
                  title="More Animals"
                />
                <InteractiveDrawingGrid
                  drawings={grouped.unassigned}
                  categoryNames={categoryNames}
                />
              </Container>
            </section>
          )}

          {paged.status === "ok" && paged.totalPages > 1 && (
            <div className="border-b border-border py-6">
              <Container>
                <CrawlablePagination
                  currentPage={paged.page}
                  totalPages={paged.totalPages}
                  prevHref={paged.prevHref}
                  nextHref={paged.nextHref}
                  pageLinks={paged.pageLinks}
                  label="Animals to Draw pages"
                />
              </Container>
            </div>
          )}

          {/* 2b. Full step-by-step guided sketch idea library */}
          <section
            id="step-by-step-ideas"
            aria-label="Step-by-step animal ideas"
            className="scroll-mt-24 border-b border-border bg-surface py-[var(--section-space)]"
          >
            <Container>
              <CategoryIdeasList
                categoryName="Animals"
                ideas={guidedIdeas}
                heading="30 Step-by-Step Animal Drawing Ideas"
                headingLevel={2}
                hideBorderTop
                initialLimit={12}
              />
            </Container>
          </section>

          {/* 3. Rabbit / Turtle / Heron shape construction studies */}
          <section
            id="animal-shape-studies"
            aria-labelledby="animal-shape-studies-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="animal-shape-studies-heading"
                title="Three Simple Animal Shape Studies"
                description="Block in the largest body oval or dome first before adding ears, shells, or feathers."
              />
              <AnimalShapeTrio />
            </Container>
          </section>

          {/* 4. Curled vs extended pose comparison */}
          <section
            id="pose-comparison"
            aria-labelledby="pose-comparison-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="pose-comparison-heading"
                title="Curled Pose vs. Extended Pose"
                description="Changing one curve in the spine shifts an animal from quiet sleep to lively motion."
              />
              <CurledVsExtendedPose />
            </Container>
          </section>

          {/* 5. Practical construction Q&A */}
          <section
            id="animals-qa"
            aria-labelledby="animals-qa-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="animals-qa-heading"
                title="Common Construction Question"
              />
              <div className="overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                <details className="group" open>
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base leading-6 font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden [@media(hover:hover)]:hover:bg-paper/60">
                    <span>
                      How do I keep a standing animal or bird from looking like
                      it is tipping over?
                    </span>
                    <ChevronDown
                      className="size-5 shrink-0 text-teal transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary sm:text-base">
                    Drop a light vertical center line from the middle of the
                    body oval before sketching the feet. On a one-legged heron,
                    place the planted foot right on that plumb line. On a
                    four-legged animal, make sure the hooves split evenly on
                    both sides of it so the weight looks grounded.
                  </p>
                </details>
              </div>
            </Container>
          </section>

          {/* 6. Related collections */}
          <section
            aria-labelledby="animals-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="animals-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              <p className="text-sm font-medium text-ink-secondary">
                Want a surprise animal to sketch right away?{" "}
                <Link
                  href="/random-things-to-draw"
                  className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                >
                  <span>Open Roll a Drawing</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                .
              </p>
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
