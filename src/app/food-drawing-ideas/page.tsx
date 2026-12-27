import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CategoryIdeasList } from "@/components/drawings/category-ideas-list";
import { CrawlablePagination } from "@/components/drawings/crawlable-pagination";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import {
  FoodShapeTrio,
  RealisticVsFaceSnack,
} from "@/components/guides/food-study-diagrams";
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
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";
import { buildFoodGroups } from "@/lib/food-groups";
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
const PAGE_ROUTE = getRouteDefinition("food-drawing-ideas");
const PAGE_URL = getCanonicalUrl(PAGE_ROUTE);
const PAGE_TITLE = "Food Drawing Ideas – Fruit, Snacks and Drinks";
const PAGE_DESCRIPTION =
  "Show a wedge as a triangle, a doughnut as nested ovals and an expressive berry. Browse illustrated references and try a variation.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("food-drawing-ideas", ACTIVE_MODE),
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
        alt: "Food drawing ideas with watermelon wedge, doughnut ovals, and smiling berry diagrams",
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
      name: "Food Drawing Ideas",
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
    description: "Smiling treats, rounded pets, and cozy expressions.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "Easy Things to Draw",
    description: "Simple triangles, ovals, and arcs for beginner sketchbooks.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
  {
    title: "How to Draw Cute Things",
    description: "Follow the four-step smiling strawberry lesson.",
    href: "/how-to-draw-cute-things",
    tone: "yellow",
  },
];

export default function FoodDrawingIdeasPage() {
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

  const foodCards = allCards.filter((card) => card.category === "food");
  const guidedIdeas = getSketchIdeasByCategory("food");
  const paged = resolvePaginatedSlice(foodCards, 1, {
    basePath: "/food-drawing-ideas",
    pageSize: HUB_PAGE_SIZE,
  });
  const firstSlice = paged.status === "ok" ? paged.items : [];
  const featuredFood = firstSlice[0] ?? null;
  const remainingFood = firstSlice.slice(1);
  const grouped = buildFoodGroups(remainingFood);
  const allGroupCount = buildFoodGroups(firstSlice).coverage.groupCount;
  const showStrawberryGuide = isHrefEnabled("/how-to-draw-cute-things", mode);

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
            aria-labelledby="food-heading"
            className="border-b border-border bg-coral/25 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Food Drawing Ideas" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="coral">
                    {foodCards.length}{" "}
                    {foodCards.length === 1 ? "food sketch" : "food sketches"}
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
                  id="food-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Food Drawing Ideas
                </h1>
              </div>

              {featuredFood ? (
                <div className="grid grid-cols-1 items-center gap-5 rounded-card-lg border border-ink/10 bg-surface p-5 shadow-card sm:p-6 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:gap-7">
                  <div className="mx-auto w-full max-w-[220px] overflow-hidden rounded-card border border-ink/10 bg-surface shadow-subtle">
                    <DrawingImage
                      image={featuredFood.image}
                      variant="generator-reference"
                      eager
                      preload
                      fetchPriority="high"
                      className="rounded-none p-3"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col gap-2.5">
                    <Badge variant="mint" className="self-start">
                      Featured food sketch
                    </Badge>
                    <h2 className="font-display text-2xl leading-7 font-extrabold text-ink sm:text-3xl sm:leading-9">
                      {featuredFood.title}
                    </h2>
                    <p className="max-w-[54ch] text-base leading-6 text-ink-secondary">
                      {featuredFood.startingTip}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-card-lg border border-border bg-surface px-6 py-8 text-center">
                  <p className="font-display text-lg font-extrabold text-ink">
                    No published food references are available yet.
                  </p>
                  <p className="mt-1 text-sm text-ink-secondary">
                    New fruit, snack, dessert, and drink illustrations are
                    awaiting review before publication.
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
              id="more-food"
              aria-labelledby="more-food-heading"
              className="border-b border-border py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-5">
                <SectionHeading
                  level={2}
                  id="more-food-heading"
                  title="More Food Ideas"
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
                  label="Food Drawing Ideas pages"
                />
              </Container>
            </div>
          )}

          {/* 2b. Full step-by-step guided sketch idea library */}
          <section
            id="step-by-step-ideas"
            aria-label="Step-by-step food ideas"
            className="scroll-mt-24 border-b border-border bg-surface py-[var(--section-space)]"
          >
            <Container>
              <CategoryIdeasList
                categoryName="Food"
                ideas={guidedIdeas}
                heading="30 Step-by-Step Food Drawing Ideas"
                headingLevel={2}
                hideBorderTop
                initialLimit={12}
              />
            </Container>
          </section>

          {/* 3. Wedge, doughnut & berry shape studies */}
          <section
            id="food-shape-studies"
            aria-labelledby="food-shape-studies-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="food-shape-studies-heading"
                title="Three Simple Food Shape Studies"
                description="Turn simple triangles, nested ovals, and soft hearts into crisp fruit and bakery sketches."
              />
              <FoodShapeTrio />
            </Container>
          </section>

          {/* 4. Realistic snack vs cute face variation */}
          <section
            id="plain-vs-face"
            aria-labelledby="plain-vs-face-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="plain-vs-face-heading"
                title="Plain Snack Study vs. Face Variation"
                description="Decide whether you want surface details or a friendly character before adding the last marks."
              />
              <RealisticVsFaceSnack />
            </Container>
          </section>

          {/* 5. Practical construction Q&A */}
          <section
            id="food-qa"
            aria-labelledby="food-qa-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="food-qa-heading"
                title="Common Construction Question"
              />
              <div className="overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                <details className="group" open>
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base leading-6 font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden [@media(hover:hover)]:hover:bg-paper/60">
                    <span>
                      How do I keep a tilted doughnut hole centered inside the
                      ring?
                    </span>
                    <ChevronDown
                      className="size-5 shrink-0 text-teal transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary sm:text-base">
                    Lightly draw one straight horizontal guideline across the
                    middle of the outer oval first, then sketch the smaller
                    inner hole oval centered along that exact same line. Add
                    the wavy glaze drips only after both ovals sit evenly.
                  </p>
                </details>
              </div>
            </Container>
          </section>

          {/* 6. Related collections & strawberry guide */}
          <section
            aria-labelledby="food-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="food-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              {showStrawberryGuide && (
                <p className="text-sm font-medium text-ink-secondary">
                  Ready to follow the full four-step strawberry lesson?{" "}
                  <Link
                    href="/how-to-draw-cute-things"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Open How to Draw Cute Things</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  .
                </p>
              )}
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
