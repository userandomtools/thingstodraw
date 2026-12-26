import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import { CoolTechniqueComparisons } from "@/components/guides/cool-technique-comparisons";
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
import { buildCoolGroups } from "@/lib/cool-groups";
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
const PAGE_URL = getCanonicalUrl(getRouteDefinition("cool-things-to-draw"));
const PAGE_TITLE = "Cool Things to Draw – Simple Tricks for Depth and Motion";
const PAGE_DESCRIPTION =
  "Try a floating paper plane, a planet with rings or a glowing crystal. See how one change adds depth.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("cool-things-to-draw", ACTIVE_MODE),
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
      name: "Cool Things to Draw",
      item: PAGE_URL,
    },
  ],
};

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Space Drawing Ideas",
    description: "Ringed planets, offset-circle crescents, rockets, and star spacing.",
    href: "/space-drawing-ideas",
    tone: "lavender",
  },
  {
    title: "Nature Drawing Ideas",
    description: "Leaf veins, petal symmetry, layered peaks, and bark swatches.",
    href: "/nature-drawing-ideas",
    tone: "mint",
  },
  {
    title: "Easy Things to Draw",
    description: "Master basic circles, ovals, and triangles first.",
    href: "/easy-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Random Things to Draw",
    description: "Roll a prompt to test occlusion, shadows, or tilt.",
    href: "/random-things-to-draw",
    tone: "coral",
  },
];

export default function CoolThingsToDrawPage() {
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

  const { groups, coverage } = buildCoolGroups(drawingCards);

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
            id="cool-intro"
            className="border-b border-border bg-lavender/45 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Cool Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                {coverage.totalCool > 0 && (
                  <Badge variant="lavender" size="sm" className="w-fit">
                    {coverage.totalCool} cool{" "}
                    {coverage.totalCool === 1 ? "sketch" : "sketches"} across{" "}
                    {coverage.categoryCount}{" "}
                    {coverage.categoryCount === 1 ? "subject" : "subjects"}
                  </Badge>
                )}
                <h1 className="font-display font-extrabold text-ink">
                  Cool Things to Draw
                </h1>
                <p className="max-w-[58ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Try a floating paper plane, a ringed planet, or faceted
                  crystal shapes. Each before-and-after pair shows how one small
                  change adds depth, form, or motion.
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-extrabold">
                  <Link
                    href="/#explore"
                    className="inline-flex min-h-9 items-center gap-1.5 text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    <span>Browse Space &amp; Objects</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  {isHrefEnabled("/easy-things-to-draw", mode) && (
                    <Link
                      href="/easy-things-to-draw"
                      className="inline-flex min-h-9 items-center gap-1.5 text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      <span>Start with Easy shapes</span>
                    </Link>
                  )}
                </div>
              </div>
            </Container>
          </section>

          <section
            id="technique-pairs"
            aria-labelledby="technique-pairs-heading"
            className="py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="technique-pairs-heading"
                title="Six Single-Technique Upgrades"
                description="Change one thing at a time (overlap, shadow, scale, facets, texture, or tilt) to lift a simple outline."
              />
              <CoolTechniqueComparisons />
            </Container>
          </section>

          {groups.length > 0 && (
            <section
              aria-label="Cool drawings by technique"
              className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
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
