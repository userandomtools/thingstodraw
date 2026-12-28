import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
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
import { isHrefEnabled } from "@/lib/route-registry";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";
import { getVerifiedHomepageCounts } from "@/lib/seo-milestones";
import { getAllSketchIdeasByCategory } from "@/lib/sketch-ideas";
import type { CategoryId } from "@/types/content";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("explore", ACTIVE_MODE);

const CATEGORY_TONES: Record<CategoryId, string> = {
  animals: "bg-mint/45 border-teal/25",
  objects: "bg-yellow/30 border-ink/15",
  nature: "bg-mint/35 border-teal/20",
  food: "bg-coral/25 border-coral/45",
  space: "bg-paper-muted border-ink/15",
  fantasy: "bg-lavender/50 border-ink/15",
};

const COLLECTION_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Easy Things to Draw",
    description: "Beginner-friendly shapes built from one or two clean outlines.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
  {
    title: "Cute Things to Draw",
    description: "Rounded animals, smiling snacks, and playful mini doodles.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "Cool Things to Draw",
    description: "Space rings, folded gliders, dragons, and simple depth tricks.",
    href: "/cool-things-to-draw",
    tone: "lavender",
  },
  {
    title: "Things to Draw When Bored",
    description: "Quick sketchbook picks and fast creative resets.",
    href: "/things-to-draw-when-bored",
    tone: "yellow",
  },
  {
    title: "Fun Things to Draw",
    description: "Playful subjects, games, and lively combinations to try next.",
    href: "/fun-things-to-draw",
    tone: "mint",
  },
  {
    title: "Drawing Guides",
    description: "Step-by-step lessons on shapes, moons, stars, cards, and whiteboards.",
    href: "/guides",
    tone: "yellow",
  },
];

const TOOL_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Random Drawing Generator",
    description: "Filter by subject, difficulty, or mood and roll one illustrated idea.",
    href: "/random-things-to-draw",
    tone: "mint",
  },
  {
    title: "Drawing Prompt Generator",
    description: "Mix subjects, settings, and twists into original scenes.",
    href: "/drawing-prompt-generator",
    tone: "lavender",
  },
  {
    title: "What to Draw Wheel",
    description: "Spin for a random subject when you cannot decide what to sketch.",
    href: "/what-to-draw-wheel",
    tone: "yellow",
  },
];

export default function ExplorePage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const allCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const cardById = new Map(allCards.map((c) => [c.id, c]));
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;
  const ideasByCategory = getAllSketchIdeasByCategory();
  const counts = getVerifiedHomepageCounts(mode);

  const visibleCollections = COLLECTION_LINKS.filter((item) =>
    isHrefEnabled(item.href, mode),
  );
  const visibleTools = TOOL_LINKS.filter((item) =>
    isHrefEnabled(item.href, mode),
  );

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("explore")} />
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
          {/* 1. Directory header with exact verified counts */}
          <section
            aria-labelledby="explore-heading"
            className="border-b border-border bg-mint/25 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Explore" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="mint">
                    {counts.publishedIllustratedDrawings} illustrated drawings
                  </Badge>
                  <Badge variant="neutral">
                    {counts.uniqueDrawingSubjects} unique subjects &amp; ideas
                  </Badge>
                </div>
                <h1
                  id="explore-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Explore All Drawing Ideas
                </h1>
                <p className="max-w-[60ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Jump straight into any subject gallery, mood collection, step
                  guide, or interactive generator — or scroll below to browse
                  every published illustration on one page.
                </p>
              </div>

              <nav aria-label="Explore sections" className="flex flex-wrap gap-2">
                <a
                  href="#subjects"
                  className="inline-flex min-h-10 items-center rounded-full border border-ink/15 bg-surface px-4 text-sm font-bold whitespace-nowrap text-ink shadow-subtle [@media(hover:hover)]:hover:border-teal [@media(hover:hover)]:hover:text-teal"
                >
                  Subjects
                </a>
                <a
                  href="#collections"
                  className="inline-flex min-h-10 items-center rounded-full border border-ink/15 bg-surface px-4 text-sm font-bold whitespace-nowrap text-ink shadow-subtle [@media(hover:hover)]:hover:border-teal [@media(hover:hover)]:hover:text-teal"
                >
                  Collections &amp; Guides
                </a>
                <a
                  href="#tools"
                  className="inline-flex min-h-10 items-center rounded-full border border-ink/15 bg-surface px-4 text-sm font-bold whitespace-nowrap text-ink shadow-subtle [@media(hover:hover)]:hover:border-teal [@media(hover:hover)]:hover:text-teal"
                >
                  Generators &amp; Wheel
                </a>
                <a
                  href="#all-illustrations"
                  className="inline-flex min-h-10 items-center rounded-full border border-ink/15 bg-surface px-4 text-sm font-bold whitespace-nowrap text-ink shadow-subtle [@media(hover:hover)]:hover:border-teal [@media(hover:hover)]:hover:text-teal"
                >
                  All Illustrated Drawings ({allCards.length})
                </a>
              </nav>
            </Container>
          </section>

          {/* 2. Six primary subject hubs */}
          <section
            id="subjects"
            aria-labelledby="subjects-heading"
            className="scroll-mt-20 border-b border-border py-[var(--section-space)] sm:scroll-mt-24"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="subjects-heading"
                title="Browse by Subject"
                description="Each subject page groups its illustrated references alongside guided written sketching ideas."
              />

              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => {
                  const catDrawings = allCards.filter(
                    (d) => d.category === cat.id,
                  );
                  const catIdeas = ideasByCategory[cat.id] ?? [];
                  const thumbCard =
                    cardById.get(cat.thumbnailDrawingId) ?? catDrawings[0];
                  const href = cat.landingPage;
                  const canLink = href && isHrefEnabled(href, mode);
                  const content = (
                    <>
                      <div className="aspect-square w-24 shrink-0 overflow-hidden rounded-card border border-ink/10 bg-surface sm:w-28">
                        {thumbCard ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={thumbCard.image.src}
                            alt={thumbCard.image.alt}
                            width={thumbCard.image.width}
                            height={thumbCard.image.height}
                            loading="eager"
                            decoding="async"
                            className="h-full w-full object-contain p-1.5"
                          />
                        ) : null}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <h3 className="font-display text-lg font-extrabold text-ink">
                          {cat.name}
                        </h3>
                        <p className="text-xs font-bold text-teal">
                          {catDrawings.length} illustrated · {catIdeas.length}{" "}
                          guided ideas
                        </p>
                        <p className="line-clamp-2 text-sm leading-5 text-ink-secondary">
                          {cat.description}
                        </p>
                      </div>
                      <ArrowRight
                        className="size-4 shrink-0 self-center text-teal transition-transform duration-[var(--duration-fast)] [@media(hover:hover)]:group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </>
                  );

                  return (
                    <li key={cat.id} className="min-w-0">
                      {canLink && href ? (
                        <Link
                          href={href}
                          className={`group flex h-full items-center gap-4 rounded-card-lg border p-3.5 shadow-subtle transition-all duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-teal/55 ${CATEGORY_TONES[cat.id]}`}
                        >
                          {content}
                        </Link>
                      ) : (
                        <div
                          className={`flex h-full items-center gap-4 rounded-card-lg border p-3.5 shadow-subtle ${CATEGORY_TONES[cat.id]}`}
                        >
                          {content}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Container>
          </section>

          {/* 3. Collections & Guides */}
          <section
            id="collections"
            aria-labelledby="collections-heading"
            className="scroll-mt-20 border-b border-border bg-paper-muted/35 py-[var(--section-space)] sm:scroll-mt-24"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="collections-heading"
                title="Collections & Guides"
                description="Browse by skill level, mood, or jump straight into step-by-step lessons."
              />
              <CollectionLinksRow links={visibleCollections} />
            </Container>
          </section>

          {/* 4. Interactive Tools */}
          {visibleTools.length > 0 && (
            <section
              id="tools"
              aria-labelledby="tools-heading"
              className="scroll-mt-20 border-b border-border py-[var(--section-space)] sm:scroll-mt-24"
            >
              <Container className="flex flex-col gap-6">
                <SectionHeading
                  level={2}
                  id="tools-heading"
                  title="Drawing Tools"
                  description="Let a generator or spin wheel pick your next sketchbook page."
                />
                <CollectionLinksRow links={visibleTools} />
              </Container>
            </section>
          )}

          {/* 5. Complete published illustrated gallery */}
          <section
            id="all-illustrations"
            aria-labelledby="all-illustrations-heading"
            className="scroll-mt-20 bg-paper-muted/25 py-[var(--section-space)] sm:scroll-mt-24"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="all-illustrations-heading"
                title={`All Published Illustrations (${allCards.length})`}
                description="Tap any drawing to inspect its starting shapes, step-by-step tips, and variations, or save favorites for later."
              />
              <InteractiveDrawingGrid
                drawings={allCards}
                categoryNames={categoryNames}
              />
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
