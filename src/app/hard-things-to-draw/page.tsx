import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import {
  HARD_COMPARISONS,
  HardSkillComparison,
} from "@/components/guides/hard-skill-comparisons";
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
import {
  buildRouteMetadata,
  getCanonicalUrl,
  getRouteDefinition,
  isHrefEnabled,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";

const ACTIVE_MODE = resolveContentMode();
const PAGE_ROUTE = getRouteDefinition("hard-things-to-draw");
const PAGE_URL = getCanonicalUrl(PAGE_ROUTE);
const PAGE_TITLE = "Hard Things to Draw – Perspective, Motion and Texture";
const PAGE_DESCRIPTION =
  "Choose one skill to stretch, then compare a simple starting shape with a challenging finish.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("hard-things-to-draw", ACTIVE_MODE),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/images/branding/og-image.png", width: 1200, height: 630 }],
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
      name: "Hard Things to Draw",
      item: PAGE_URL,
    },
  ],
};

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Objects to Draw",
    description: "Cup angles, perspective rims, and layered everyday silhouettes.",
    href: "/objects-to-draw",
    tone: "yellow",
  },
  {
    title: "Nature Drawing Ideas",
    description: "Bark texture swatches, branching veins, and layered mountain bands.",
    href: "/nature-drawing-ideas",
    tone: "mint",
  },
  {
    title: "Easy Things to Draw",
    description: "Step back to simple outlines and two-shape overlaps anytime.",
    href: "/easy-things-to-draw",
    tone: "lavender",
  },
];

export default function HardThingsToDrawPage() {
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

  // Strict difficulty match only: never promote Easy or Medium records by tag.
  const hardCards = allCards.filter((card) => card.difficulty === "hard");
  const showEasyHub = isHrefEnabled("/easy-things-to-draw", mode);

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
          {/* 1. Breadcrumbs, H1 & quick jump anchors */}
          <section
            aria-labelledby="hard-heading"
            className="border-b border-border bg-lavender/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Hard Things to Draw" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="lavender">
                    {hardCards.length} of 12 verified Hard exercises ·{" "}
                    {HARD_COMPARISONS.length} worked comparisons
                  </Badge>
                </div>
                <h1
                  id="hard-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Hard Things to Draw
                </h1>
                <p className="max-w-[58ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Choose one skill to stretch, then compare a simple starting
                  shape with a challenging finish. Each study names the hard
                  part and keeps an easier fallback close by.
                </p>
              </div>

              <nav aria-label="Skill studies" className="flex flex-wrap gap-2">
                {HARD_COMPARISONS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="inline-flex min-h-10 items-center rounded-full border border-ink/15 bg-surface px-4 text-sm font-bold whitespace-nowrap text-ink shadow-subtle transition-colors [@media(hover:hover)]:hover:border-teal [@media(hover:hover)]:hover:text-teal"
                  >
                    {item.heading}
                  </a>
                ))}
              </nav>
            </Container>
          </section>

          {/* 2. Verified Hard exercises gallery (strict difficulty === "hard") */}
          <section
            id="hard-exercises"
            aria-labelledby="hard-exercises-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="hard-exercises-heading"
                title="Verified Hard Exercises"
                description={
                  hardCards.length > 0
                    ? "Drawings explicitly reviewed at Hard difficulty."
                    : "Easy and Medium records stay in their own tiers rather than filling this list."
                }
              />
              {hardCards.length > 0 ? (
                <InteractiveDrawingGrid
                  drawings={hardCards}
                  categoryNames={categoryNames}
                />
              ) : (
                <div className="rounded-card-lg border border-border bg-surface px-6 py-7 shadow-subtle">
                  <p className="font-display text-lg font-extrabold text-ink">
                    No verified Hard exercises are live yet.
                  </p>
                  <p className="mt-1.5 max-w-[60ch] text-sm leading-6 text-ink-secondary">
                    Start with the four worked comparisons below to practice
                    foreshortening, motion, overlapping layers, and irregular
                    texture while the illustrated Hard set finishes review.
                  </p>
                </div>
              )}
            </Container>
          </section>

          {/* 3. Four worked comparisons: simple start vs challenging finish */}
          {HARD_COMPARISONS.map((spec, idx) => (
            <section
              key={spec.id}
              id={spec.id}
              aria-labelledby={`${spec.id}-heading`}
              className={`scroll-mt-20 border-b border-border py-[var(--section-space)] sm:scroll-mt-24 ${idx % 2 === 0 ? "bg-paper-muted/40" : "bg-paper"}`}
            >
              <Container className="flex flex-col gap-5">
                <SectionHeading
                  level={2}
                  id={`${spec.id}-heading`}
                  title={spec.heading}
                  description={spec.summary}
                />
                <HardSkillComparison spec={spec} />
              </Container>
            </section>
          ))}

          {/* 4. Linked subjects */}
          <section
            id="hard-related"
            aria-labelledby="hard-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="hard-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              {showEasyHub && (
                <p className="text-sm font-medium text-ink-secondary">
                  Want a calmer warm-up before trying foreshortening?{" "}
                  <Link
                    href="/easy-things-to-draw"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Browse Easy Things to Draw</span>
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
