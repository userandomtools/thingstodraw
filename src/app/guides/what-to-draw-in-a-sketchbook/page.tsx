import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import {
  KeyBowMistakeComparison,
  SinglePageKeySheet,
  SketchbookKeySpread,
} from "@/components/guides/sketchbook-key-spread";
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
import { getVisibleDrawings, toCatalogIndexEntries } from "@/lib/drawings";
import { isHrefEnabled } from "@/lib/route-registry";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata(
  "what-to-draw-in-a-sketchbook",
  ACTIVE_MODE,
);

const LEFT_PAGE_STEPS = [
  {
    step: 1,
    title: "Flat front view",
    body: "Trace a light horizontal center line, draw a round bow with one hole, extend a flat shaft, and stop after three short notches along the bottom right.",
  },
  {
    step: 2,
    title: "Three-quarter tilt",
    body: "Tilt the guide line upward, squeeze the round bow into a narrow oval, and duplicate a sliver of the outer rim to show the metal thickness.",
  },
  {
    step: 3,
    title: "Side edge view",
    body: "Flatten both the bow and shaft into one narrow horizontal bar along the center line so you remember how slim the key really is.",
  },
] as const;

const RIGHT_PAGE_STEPS = [
  {
    step: 1,
    title: "Keep the shaft length",
    body: "Reuse the same straight shaft width from the left page so all three invented keys line up as a matching set.",
  },
  {
    step: 2,
    title: "Swap only the bow shape",
    body: "Replace the round bow with a crescent moon, a five-point star ring, or a veined leaf outline.",
  },
  {
    step: 3,
    title: "Simplify the teeth and stop",
    body: "Finish each tip with two or three bold shapes (steps, a wing notch, or rounded buds). Stop before adding heavy shading so the silhouettes stay crisp.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Objects to Draw",
    description: "More everyday desk and pocket items to study from angles.",
    href: "/objects-to-draw",
    tone: "yellow",
  },
  {
    title: "Things to Draw When Bored",
    description: "Quick margin, corner, and full-page sketches for blank moments.",
    href: "/things-to-draw-when-bored",
    tone: "mint",
  },
  {
    title: "Drawing With Basic Shapes",
    description: "Build cups, cats, and planes from clean construction guides.",
    href: "/guides/drawing-with-shapes",
    tone: "mint",
  },
  {
    title: "Fantasy Drawing Ideas",
    description: "Carry invented shapes into dragons, wands, and enchanted props.",
    href: "/fantasy-drawing-ideas",
    tone: "lavender",
  },
  {
    title: "Easy Things to Draw",
    description: "Simple starting silhouettes when you want an effortless warmup.",
    href: "/easy-things-to-draw",
    tone: "coral",
  },
];

export default function WhatToDrawInASketchbookPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const showObjects = isHrefEnabled("/objects-to-draw", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd
        data={buildRouteSchemaGraph("what-to-draw-in-a-sketchbook", {
          breadcrumbs: [
            { name: "Home", path: "/" },
            {
              name: "What to Draw in a Sketchbook",
              path: "/guides/what-to-draw-in-a-sketchbook",
            },
          ],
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
          {/* 1. Intro & complete two-page sketchbook spread above the fold */}
          <section
            aria-labelledby="sketchbook-guide-heading"
            className="border-b border-border bg-mint/30 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "What to Draw in a Sketchbook" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <Badge variant="mint" className="self-start">
                  One open spread exercise
                </Badge>
                <h1
                  id="sketchbook-guide-heading"
                  className="font-display font-extrabold text-ink"
                >
                  What to Draw in a Sketchbook
                </h1>
                <p className="max-w-[60ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Start with one small key from your pocket. Draw it from three
                  angles on the left page, then borrow those same shapes to
                  invent three imaginary keys on the right.
                </p>
              </div>

              <SketchbookKeySpread />
            </Container>
          </section>

          {/* 2. Step-by-step guide for left and right pages */}
          <section
            id="how-to-fill-the-spread"
            aria-labelledby="how-to-fill-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="how-to-fill-heading"
                title="How to Fill Both Pages"
                description="Draw the observation side first so your invented keys share believable weight and length."
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
                  <h3 className="font-display text-lg font-extrabold text-ink">
                    Left page: repeat one real key
                  </h3>
                  <ol className="flex flex-col gap-3 text-sm leading-6 text-ink-secondary">
                    {LEFT_PAGE_STEPS.map((item) => (
                      <li key={item.step}>
                        <strong className="text-ink">
                          {item.step}. {item.title}:
                        </strong>{" "}
                        {item.body}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-col gap-3 rounded-card-lg border border-border bg-yellow/15 p-5 shadow-subtle">
                  <h3 className="font-display text-lg font-extrabold text-ink">
                    Right page: invent three keys
                  </h3>
                  <ol className="flex flex-col gap-3 text-sm leading-6 text-ink-secondary">
                    {RIGHT_PAGE_STEPS.map((item) => (
                      <li key={item.step}>
                        <strong className="text-ink">
                          {item.step}. {item.title}:
                        </strong>{" "}
                        {item.body}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </Container>
          </section>

          {/* 3. Common mistake & fix */}
          <section
            id="common-mistake"
            aria-labelledby="common-mistake-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="common-mistake-heading"
                title="Common Mistake When Tilting the Key"
                description="If your tilted key looks bent or flat, check the shape of the bow before redrawing the teeth."
              />
              <KeyBowMistakeComparison />
            </Container>
          </section>

          {/* 4. Single-page version */}
          <section
            id="single-page-version"
            aria-labelledby="single-page-heading"
            className="border-b border-border bg-lavender/25 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="single-page-heading"
                title="Single-Page Version"
                description="Working on a pocket pad or one loose sheet? Draw a light horizontal line across the middle: observed views on top, invented keys underneath."
              />
              <SinglePageKeySheet />
              <p className="mx-auto max-w-[56ch] text-center text-sm leading-6 text-ink-secondary">
                Swap the key for a button, a paper clip, or a spoon next time.
                Three angles on top plus three variations below fills one page
                with zero blank-page guesswork.
              </p>
            </Container>
          </section>

          {/* 5. Keep Exploring */}
          <section
            aria-labelledby="sketchbook-related-heading"
            className="bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="sketchbook-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              {showObjects && (
                <p className="text-sm font-medium text-ink-secondary">
                  Need another small household subject to study from three
                  angles?{" "}
                  <Link
                    href="/objects-to-draw"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Browse Objects to Draw</span>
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