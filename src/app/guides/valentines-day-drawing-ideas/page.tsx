import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import {
  FriendshipVariationPair,
  HeartStemsStepDiagram,
  StemHeartMistake,
  type HeartStemStep,
} from "@/components/guides/valentine-diagrams";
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
  "valentines-day-drawing-ideas",
  ACTIVE_MODE,
);

const STEP_COPY: Record<HeartStemStep, { tag: string; text: string }> = {
  1: {
    tag: "Center guide",
    text: "Sketch a vertical center line with a top junction dot and a lower bottom target dot.",
  },
  2: {
    tag: "Heart stems",
    text: "Sweep two mirrored green curves outward from the top dot and meet at the bottom point.",
  },
  3: {
    tag: "Leaves & fruit",
    text: "Add two rounded mint leaves at the dip and two slightly overlapping coral cherries below.",
  },
  4: {
    tag: "Finish",
    text: "Thicken the outlines, add cream shine highlights, tiny smiles, and one small top sparkle.",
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
    title: "Cute Things to Draw",
    description: "More rounded characters, smiling food, and tiny card corners.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "Food Drawing Ideas",
    description: "Strawberries, cherries, and sweet snacks for paired sketches.",
    href: "/food-drawing-ideas",
    tone: "mint",
  },
  {
    title: "How to Draw Cute Things",
    description: "Low, wide eye placement and rounded corners in four steps.",
    href: "/how-to-draw-cute-things",
    tone: "coral",
  },
  {
    title: "Easy Things to Draw",
    description: "Simple starting shapes when you want a quick card doodle.",
    href: "/easy-things-to-draw",
    tone: "lavender",
  },
  {
    title: "Mother's Day Drawing Ideas",
    description: "Favorite mug, tucked tulip, memory border, and caregiver swap.",
    href: "/guides/mothers-day-drawing-ideas",
    tone: "mint",
  },
];

export default function ValentinesDayDrawingIdeasPage() {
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

  const cherries = cardById.get("twin-cherries") ?? null;
  const showCardGuide = isHrefEnabled(
    "/guides/birthday-card-drawing-ideas",
    mode,
  );
  const steps: HeartStemStep[] = [1, 2, 3, 4];

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd
        data={buildRouteSchemaGraph("valentines-day-drawing-ideas", {
          breadcrumbs: [
            { name: "Home", path: "/" },
            {
              name: "Valentine's Day Drawing Ideas",
              path: "/guides/valentines-day-drawing-ideas",
            },
          ],
          primaryImage: cherries
            ? {
                imageSrc: cherries.image.src,
                name: cherries.title,
                caption: cherries.image.alt,
                width: cherries.image.width,
                height: cherries.image.height,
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
          {/* 1. Hero pairing real twin cherries with the curved-stem heart */}
          <section
            aria-labelledby="valentine-heading"
            className="border-b border-border bg-coral/20 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Valentine's Day Drawing Ideas" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <Badge variant="coral" className="self-start">
                  Seasonal card sketches
                </Badge>
                <h1
                  id="valentine-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Valentine&apos;s Day Drawing Ideas
                </h1>
                <p className="max-w-[60ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Sweep two curved stems into a heart shape, or pair two simple
                  fruit drawings side by side like these twin cherries. Both sit
                  cleanly on a small note or folded card.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {cherries && (
                  <figure className="flex flex-col items-center gap-2 rounded-card-lg border border-ink/10 bg-surface p-5 text-center shadow-card">
                    <div className="w-full max-w-[190px] overflow-hidden rounded-card bg-surface">
                      <DrawingImage
                        image={cherries.image}
                        variant="category-preview"
                        eager
                        preload
                        fetchPriority="high"
                        className="rounded-none p-2"
                      />
                    </div>
                    <figcaption className="flex flex-col gap-0.5">
                      <span className="font-display text-sm font-extrabold text-ink">
                        Paired Fruit · Twin Cherries
                      </span>
                      <span className="text-xs leading-5 text-ink-secondary">
                        Two glossy coral cherries meeting under one curved stem
                        and mint leaf.
                      </span>
                    </figcaption>
                  </figure>
                )}

                <figure className="flex flex-col items-center justify-center gap-2 rounded-card-lg border border-ink/10 bg-surface p-5 text-center shadow-card">
                  <HeartStemsStepDiagram step={4} className="max-w-[190px]" />
                  <figcaption className="flex flex-col gap-0.5">
                    <span className="font-display text-sm font-extrabold text-ink">
                      Two Curved Stems → Heart
                    </span>
                    <span className="text-xs leading-5 text-ink-secondary">
                      Mirrored green stems bend outward around a pair of small
                      smiling cherries.
                    </span>
                  </figcaption>
                </figure>
              </div>
            </Container>
          </section>

          {/* 2. Four-step curved-stem heart builder */}
          <section
            id="heart-stems"
            aria-labelledby="heart-stems-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="heart-stems-heading"
                title="Two Curved Stems Forming a Heart"
                description="Four aligned steps moving from one light center line to a finished pair of smiling cherries."
              />
              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {steps.map((s) => (
                  <li
                    key={s}
                    className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-4 shadow-subtle"
                  >
                    <div className="rounded-card border border-ink/8 bg-paper/70 p-2">
                      <HeartStemsStepDiagram step={s} />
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
            aria-labelledby="valentine-mistake-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="valentine-mistake-heading"
                title="Common Mistake: Lopsided Stem Curves"
                description="Keep both top arches the same height so the heart silhouette feels calm and balanced."
              />
              <StemHeartMistake />
            </Container>
          </section>

          {/* 4. Friendship variation + card layout guide link */}
          <section
            id="friendship-variation"
            aria-labelledby="friendship-variation-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="friendship-variation-heading"
                title="Friendship Variation: No Hearts Needed"
                description="Making a note for a classmate, sibling, or friend? Swap the heart loop for crossed flower stems tied with a small ribbon."
              />
              <FriendshipVariationPair />
              {showCardGuide && (
                <p className="text-sm font-medium text-ink-secondary">
                  Putting this on a folded card? Use the open-center layout and
                  inside note lines from{" "}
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
            aria-labelledby="valentine-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="valentine-related-heading"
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