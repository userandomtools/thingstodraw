import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import {
  CaregiverVariationPair,
  MugFlowerStepDiagram,
  MugStemMistake,
  type MugFlowerStep,
} from "@/components/guides/mothers-day-diagrams";
import {
  CollectionLinksRow,
  type RelatedCollectionLink,
} from "@/components/home/collection-links-row";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { JsonLd } from "@/components/seo/json-ld";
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

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata(
  "mothers-day-drawing-ideas",
  ACTIVE_MODE,
);

const STEP_COPY: Record<MugFlowerStep, { tag: string; text: string }> = {
  1: {
    tag: "Mug & rim",
    text: "Sketch an upright mug cylinder with an open oval rim and a rounded right-side handle.",
  },
  2: {
    tag: "Tuck one flower",
    text: "Add a rounded coral tulip and small leaf rising behind the front curve of the rim oval.",
  },
  3: {
    tag: "Border margin",
    text: "Box a light dashed margin around the edge and leave clear space underneath for your note.",
  },
  4: {
    tag: "Memory border",
    text: "Repeat tiny icons from a shared memory (leaves, waves, stars, and dots) along the outer frame.",
  },
};

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Birthday Card Drawing Ideas",
    description: "Reuse the folded card layout and roomy inside writing space.",
    href: "/guides/birthday-card-drawing-ideas",
    tone: "yellow",
  },
  {
    title: "Nature Drawing Ideas",
    description: "More simple tulips, leaves, and garden border icons.",
    href: "/nature-drawing-ideas",
    tone: "mint",
  },
  {
    title: "Objects to Draw",
    description: "Practice cups, handles, and cozy desk items from observation.",
    href: "/objects-to-draw",
    tone: "lavender",
  },
  {
    title: "Cute Things to Draw",
    description: "Soft rounded shapes and friendly doodles for card corners.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "Easy Things to Draw",
    description: "Quick beginner starting shapes when you want to keep it simple.",
    href: "/easy-things-to-draw",
    tone: "yellow",
  },
];

export default function MothersDayDrawingIdeasPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const cardById = new Map(
    toPublicDrawingCards(rawDrawings, visibleCollectionIds).map((c) => [
      c.id,
      c,
    ]),
  );
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const teacup = cardById.get("daisy-teacup") ?? null;
  const tulip = cardById.get("single-tulip") ?? null;
  const showCardGuide = isHrefEnabled(
    "/guides/birthday-card-drawing-ideas",
    mode,
  );
  const steps: MugFlowerStep[] = [1, 2, 3, 4];

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd
        data={buildRouteSchemaGraph("mothers-day-drawing-ideas", {
          breadcrumbs: [
            { name: "Home", path: "/" },
            {
              name: "Mother's Day Drawing Ideas",
              path: "/guides/mothers-day-drawing-ideas",
            },
          ],
          primaryImage: teacup
            ? {
                imageSrc: teacup.image.src,
                name: teacup.title,
                caption: teacup.image.alt,
                width: teacup.image.width,
                height: teacup.image.height,
              }
            : undefined,
        })}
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
          {/* 1. Hero showing finished mug, flower & shared-memory border */}
          <section
            aria-labelledby="mothers-day-heading"
            className="border-b border-border bg-mint/30 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Mother's Day Drawing Ideas" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <Badge variant="mint" className="self-start">
                  Seasonal keepsake drawing
                </Badge>
                <h1
                  id="mothers-day-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Mother&apos;s Day Drawing Ideas
                </h1>
                <p className="max-w-[60ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Draw a favorite mug with one flower tucked inside, then frame
                  the edges with small repeating icons from a shared memory
                  (leaves, waves, stars, or book stacks). Leave the bottom
                  margin open for your own message.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <figure className="flex flex-col items-center justify-center gap-2 rounded-card-lg border border-ink/10 bg-surface p-4 text-center shadow-card">
                  <MugFlowerStepDiagram step={4} className="max-w-[180px]" />
                  <figcaption className="font-display text-sm font-extrabold text-ink">
                    Mug, Tulip &amp; Memory Border
                  </figcaption>
                </figure>

                {teacup && (
                  <figure className="flex flex-col items-center justify-center gap-2 rounded-card-lg border border-ink/10 bg-surface p-4 text-center shadow-card">
                    <div className="w-full max-w-[165px] overflow-hidden rounded-card bg-surface">
                      <DrawingImage
                        image={teacup.image}
                        variant="category-preview"
                        eager
                        preload
                        fetchPriority="high"
                        className="rounded-none p-2"
                      />
                    </div>
                    <figcaption className="font-display text-sm font-extrabold text-ink">
                      Reference · {teacup.title}
                    </figcaption>
                  </figure>
                )}

                {tulip && (
                  <figure className="flex flex-col items-center justify-center gap-2 rounded-card-lg border border-ink/10 bg-surface p-4 text-center shadow-card">
                    <div className="w-full max-w-[165px] overflow-hidden rounded-card bg-surface">
                      <DrawingImage
                        image={tulip.image}
                        variant="category-preview"
                        eager
                        className="rounded-none p-2"
                      />
                    </div>
                    <figcaption className="font-display text-sm font-extrabold text-ink">
                      Reference · {tulip.title}
                    </figcaption>
                  </figure>
                )}
              </div>
            </Container>
          </section>

          {/* 2. Four-step mug + flower + memory border */}
          <section
            id="mug-and-flower"
            aria-labelledby="mug-and-flower-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="mug-and-flower-heading"
                title="Favorite Mug, Flower & Memory Border"
                description="Four aligned steps using simple oval rims, one tucked stem, and a quiet margin of repeating icons."
              />
              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {steps.map((s) => (
                  <li
                    key={s}
                    className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-4 shadow-subtle"
                  >
                    <div className="rounded-card border border-ink/8 bg-paper/70 p-2">
                      <MugFlowerStepDiagram step={s} />
                    </div>
                    <span className="font-display text-xs font-extrabold tracking-[0.04em] text-teal uppercase">
                      {s}. {STEP_COPY[s].tag}
                    </span>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {STEP_COPY[s].text}
                    </p>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          {/* 3. Common mistake */}
          <section
            id="common-mistake"
            aria-labelledby="mug-mistake-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="mug-mistake-heading"
                title="Common Mistake: Stem Crossing the Rim"
                description="Make the flower look tucked inside the mug by hiding the lower stem behind the front lip."
              />
              <MugStemMistake />
            </Container>
          </section>

          {/* 4. Caregiver variation */}
          <section
            id="caregiver-variation"
            aria-labelledby="caregiver-variation-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="caregiver-variation-heading"
                title="Caregiver Variation: Any Name or Routine"
                description="Mother's Day is celebrated on different dates around the world and honors many kinds of caregivers. Swap the tulip for steam curls and add a quiet routine strip with room for any name."
              />
              <CaregiverVariationPair />
              {showCardGuide && (
                <p className="text-sm font-medium text-ink-secondary">
                  Turning this into a folded greeting card? Use the front and
                  inside spacing in{" "}
                  <Link
                    href="/guides/birthday-card-drawing-ideas"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Birthday Card Drawing Ideas</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  .
                </p>
              )}
            </Container>
          </section>

          {/* 5. Keep Exploring */}
          <section
            aria-labelledby="mothers-day-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="mothers-day-related-heading"
                title="Keep Exploring"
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