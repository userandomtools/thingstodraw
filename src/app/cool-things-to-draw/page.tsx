import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DrawingImage } from "@/components/drawings/drawing-image";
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
  isHrefEnabled,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("cool-things-to-draw", ACTIVE_MODE);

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
  {
    title: "Fantasy Drawing Ideas",
    description: "Dragons, enchanted objects, and glowing crystal breakdowns.",
    href: "/fantasy-drawing-ideas",
    tone: "lavender",
  },
  {
    title: "How to Draw a Star",
    description: "Clean five-point crossing guides and crisp four-point sparkles.",
    href: "/guides/how-to-draw-a-star",
    tone: "yellow",
  },
];

const EXPERIMENT_SPECS = [
  {
    id: "ringed-planet",
    experiment: "Perspective experiment",
    badgeVariant: "lavender" as const,
    change: "Change the tilt and openness of the ring oval",
    instruction:
      "Redraw the sphere twice: once with a nearly flat ring oval (looking edge-on) and once with a wider open oval (looking down from above). Erase the hidden back arc behind the planet both times.",
  },
  {
    id: "paper-airplane",
    experiment: "Shadow experiment",
    badgeVariant: "yellow" as const,
    change: "One surprising change: drop a detached oval shadow below the glider",
    instruction:
      "Draw the folded plane twice on blank paper. Leave the first bare; on the second, add one flat oval shadow underneath the wings so the plane lifts off the page. Lowering the shadow makes it look higher up.",
  },
  {
    id: "pocket-dragon",
    experiment: "Scale experiment",
    badgeVariant: "mint" as const,
    change: "Place an everyday prop right beside the creature",
    instruction:
      "A lone dragon looks life-sized until you give it a size clue. Sketch a giant teacup, pencil, or four-hole button right beside it so the seated dragon instantly reads pocket-sized.",
  },
] as const;

export default function CoolThingsToDrawPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const drawingCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const cardById = new Map(drawingCards.map((card) => [card.id, card]));
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const { groups, coverage } = buildCoolGroups(drawingCards);
  const experimentEntries = EXPERIMENT_SPECS.map((spec) => ({
    ...spec,
    card: cardById.get(spec.id) ?? null,
  })).filter((entry) => entry.card !== null);

  const enabledRelatedLinks = RELATED_LINKS.filter((item) => {
    const basePath = item.href.split("#")[0] || "/";
    return isHrefEnabled(basePath, mode);
  });

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("cool-things-to-draw")} />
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
                  Cool things to draw usually start as familiar shapes with one
                  unexpected change: a ring wrapping behind a sphere, a shadow
                  floating under a paper glider, or a giant cup beside a tiny
                  dragon.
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

              {experimentEntries.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {experimentEntries.map((entry, idx) => (
                    <figure
                      key={entry.id}
                      className="flex flex-col items-center gap-2 rounded-card-lg border border-ink/10 bg-surface p-4 text-center shadow-card"
                    >
                      <div className="w-full max-w-[160px] overflow-hidden rounded-card bg-surface">
                        <DrawingImage
                          image={entry.card!.image}
                          variant="category-preview"
                          eager
                          preload={idx === 0}
                          fetchPriority={idx === 0 ? "high" : undefined}
                          className="rounded-none p-2"
                        />
                      </div>
                      <figcaption className="flex flex-col gap-0.5">
                        <span className="font-display text-sm font-extrabold text-ink">
                          {entry.card!.title}
                        </span>
                        <span className="text-xs font-semibold text-teal">
                          {entry.experiment}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </Container>
          </section>

          <section
            id="technique-pairs"
            aria-labelledby="technique-pairs-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="technique-pairs-heading"
                title="Six Single-Technique Upgrades"
                description="Change one thing at a time (overlap, shadow, scale, facets, texture, or tilt) to make a familiar shape surprising."
              />
              <CoolTechniqueComparisons />
            </Container>
          </section>

          {experimentEntries.length > 0 && (
            <section
              id="one-change-experiments"
              aria-labelledby="one-change-experiments-heading"
              className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-6">
                <SectionHeading
                  level={2}
                  id="one-change-experiments-heading"
                  title="Three Real References, Three Experiments"
                  description="Pick one finished reference and change just a single variable (perspective, shadow, or scale) to push it further."
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {experimentEntries.map((entry) => (
                    <article
                      key={entry.id}
                      className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                    >
                      <div className="mx-auto w-full max-w-[168px] overflow-hidden rounded-card border border-ink/8 bg-paper/60">
                        <DrawingImage
                          image={entry.card!.image}
                          variant="category-preview"
                          eager
                          className="rounded-none p-2"
                        />
                      </div>
                      <Badge
                        variant={entry.badgeVariant}
                        size="sm"
                        className="self-start"
                      >
                        {entry.experiment}
                      </Badge>
                      <h3 className="font-display text-xl font-extrabold text-ink">
                        {entry.card!.title}
                      </h3>
                      <p className="text-sm leading-5 font-semibold text-ink">
                        {entry.change}
                      </p>
                      <p className="text-sm leading-6 text-ink-secondary">
                        {entry.instruction}
                      </p>
                    </article>
                  ))}
                </div>
              </Container>
            </section>
          )}

          {groups.length > 0 && (
            <section
              aria-label="Cool drawings by technique"
              className="border-t border-border bg-paper py-[var(--section-space)]"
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
                {isHrefEnabled("/pencil-drawing-ideas", mode) && (
                  <p className="text-sm font-medium text-ink-secondary">
                    Want to add soft shadows and clean shading to your cool sketches?{" "}
                    <Link
                      href="/pencil-drawing-ideas"
                      className="font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      Explore Pencil Drawing Ideas
                    </Link>
                    .
                  </p>
                )}
              </Container>
            </section>
          )}
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
