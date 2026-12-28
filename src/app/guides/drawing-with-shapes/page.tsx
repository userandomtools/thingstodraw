import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo";
import { buildRouteSchemaGraph } from "@/lib/schema";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import {
  CatShapesDiagram,
  CupShapesDiagram,
  MushroomShapesDiagram,
  PlaneShapesDiagram,
  RabbitPracticeDiagram,
  TiltedVsAlignedCup,
  type ShapeStage,
} from "@/components/guides/basic-shapes-step-diagrams";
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

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("drawing-with-shapes", ACTIVE_MODE);

const STAGE_CAPTIONS: Record<
  ShapeStage,
  { tag: string; cat: string; plane: string; mushroom: string; cup: string }
> = {
  1: {
    tag: "Light lines",
    cat: "Sketch a horizontal oval body and overlapping head circle.",
    plane: "Draw a diagonal flight line and light top wedge triangle.",
    mushroom: "Sketch a stem trapezoid resting on a flat ground line.",
    cup: "Draw one straight vertical centerline and two level width ticks for the rim and base.",
  },
  2: {
    tag: "Overlaps",
    cat: "Add two rounded ear triangles and a sweeping tail curve.",
    plane: "Tuck a narrow V-shaped center crease underneath the nose.",
    mushroom: "Overlap a wide semicircle dome cap across the stem top.",
    cup: "Center a wide rim oval on the top tick and a narrower base oval on the bottom tick, then join both outer walls.",
  },
  3: {
    tag: "Join & erase",
    cat: "Trace the outer contour darker and rub away dashed overlaps.",
    plane: "Join the far wing behind the fold and lighten helper guides.",
    mushroom: "Close the underside gill oval and erase the hidden stem top.",
    cup: "Darken the front rim, handle, and saucer oval; erase the dashed centerline and hidden back arc of the base.",
  },
  4: {
    tag: "Finished",
    cat: "Add closed eyes, tiny nose, gentle stripes, and wrapped tail.",
    plane: "Shade the tucked fold and trail a looping dashed flight path.",
    mushroom: "Dot uneven spots, draw short gill lines, and add grass tufts.",
    cup: "Fill with warm tea, place a simple daisy on the front curve, and finish with two steam curls.",
  },
};

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Easy Things to Draw",
    description: "More beginner sketches grouped by simple starting shape.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
  {
    title: "Animals to Draw",
    description: "Apply oval and dome guides to pets, birds, and wildlife.",
    href: "/animals-to-draw",
    tone: "yellow",
  },
  {
    title: "Objects to Draw",
    description: "Practice crisp triangles, cylinders, and folded edges.",
    href: "/objects-to-draw",
    tone: "lavender",
  },
  {
    title: "How to Draw a Star",
    description: "Apply crossing guide lines to draw even five-point stars.",
    href: "/guides/how-to-draw-a-star",
    tone: "yellow",
  },
  {
    title: "Food Drawing Ideas",
    description: "Turn wedges, nested ovals, and hearts into snacks and fruit.",
    href: "/food-drawing-ideas",
    tone: "coral",
  },
  {
    title: "Nature Drawing Ideas",
    description: "Practice leaf veins, radial flower petals, and layered peaks.",
    href: "/nature-drawing-ideas",
    tone: "mint",
  },
];

export default function DrawingWithShapesPage() {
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

  const showEasy = isHrefEnabled("/easy-things-to-draw", mode);
  const showNature = isHrefEnabled("/nature-drawing-ideas", mode);
  const stages: ShapeStage[] = [1, 2, 3, 4];

  const heroRefs = [
    { id: "sleepy-tabby-cat", label: "Circle & Oval → Cat" },
    { id: "paper-airplane", label: "Triangle → Paper Airplane" },
    { id: "spotted-mushroom", label: "Dome → Spotted Mushroom" },
  ]
    .map((entry) => ({
      ...entry,
      card: cardById.get(entry.id) ?? null,
    }))
    .filter((entry) => entry.card !== null);
  const teacupCard = cardById.get("daisy-teacup") ?? null;

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd
        data={buildRouteSchemaGraph("drawing-with-shapes", {
          breadcrumbs: showEasy
            ? [
                { name: "Home", path: "/" },
                { name: "Easy Things to Draw", path: "/easy-things-to-draw" },
                { name: "Drawing With Basic Shapes", path: "/guides/drawing-with-shapes" },
              ]
            : [
                { name: "Home", path: "/" },
                { name: "Drawing With Basic Shapes", path: "/guides/drawing-with-shapes" },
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
          {/* 1. Breadcrumbs, H1 & 3 finished exercise thumbnails */}
          <section
            aria-labelledby="shapes-guide-heading"
            className="border-b border-border bg-mint/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={
                  showEasy
                    ? [
                        { label: "Home", href: "/" },
                        {
                          label: "Easy Things to Draw",
                          href: "/easy-things-to-draw",
                        },
                        { label: "Drawing With Basic Shapes" },
                      ]
                    : [
                        { label: "Home", href: "/" },
                        { label: "Drawing With Basic Shapes" },
                      ]
                }
              />

              <div className="flex flex-col gap-2">
                <Badge variant="mint" className="self-start">
                  Four beginner exercises
                </Badge>
                <h1
                  id="shapes-guide-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Drawing With Basic Shapes
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Build a cat, a paper airplane, a mushroom, and a teacup from
                  familiar shapes, then erase the hidden guide lines.
                </p>
              </div>

              {heroRefs.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {heroRefs.map(({ id, label, card }) => (
                    <figure
                      key={id}
                      className="flex flex-col items-center gap-2 rounded-card-lg border border-ink/10 bg-surface p-4 text-center shadow-card"
                    >
                      <div className="w-full max-w-[160px] overflow-hidden rounded-card bg-surface">
                        <DrawingImage
                          image={card!.image}
                          variant="category-preview"
                          eager
                          className="rounded-none p-2"
                        />
                      </div>
                      <figcaption className="font-display text-sm font-extrabold text-ink">
                        {label}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </Container>
          </section>

          {/* 2. Exercise 1 — Cat */}
          <section
            id="cat-shapes"
            aria-labelledby="cat-shapes-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="cat-shapes-heading"
                title="Exercise 1: Oval & Circle to Cat"
                description="Four aligned layers moving from light guides to a sleeping tabby."
              />
              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {stages.map((s) => (
                  <li
                    key={s}
                    className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-4 shadow-subtle"
                  >
                    <div className="rounded-card border border-ink/8 bg-paper/70 p-2">
                      <CatShapesDiagram stage={s} />
                    </div>
                    <span className="font-display text-xs font-extrabold tracking-[0.04em] text-teal uppercase">
                      {s}. {STAGE_CAPTIONS[s].tag}
                    </span>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {STAGE_CAPTIONS[s].cat}
                    </p>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          {/* 3. Exercise 2 — Plane */}
          <section
            id="plane-shapes"
            aria-labelledby="plane-shapes-heading"
            className="border-b border-border bg-yellow/15 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="plane-shapes-heading"
                title="Exercise 2: Triangle to Paper Airplane"
                description="Anchor one long diagonal direction line first so both folded wings align cleanly."
              />
              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {stages.map((s) => (
                  <li
                    key={s}
                    className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-4 shadow-subtle"
                  >
                    <div className="rounded-card border border-ink/8 bg-paper/70 p-2">
                      <PlaneShapesDiagram stage={s} />
                    </div>
                    <span className="font-display text-xs font-extrabold tracking-[0.04em] text-teal uppercase">
                      {s}. {STAGE_CAPTIONS[s].tag}
                    </span>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {STAGE_CAPTIONS[s].plane}
                    </p>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          {/* 4. Exercise 3 — Mushroom */}
          <section
            id="mushroom-shapes"
            aria-labelledby="mushroom-shapes-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="mushroom-shapes-heading"
                title="Exercise 3: Dome to Spotted Mushroom"
                description="Close the underside with one shallow oval so the cap wraps naturally around the stem."
              />
              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {stages.map((s) => (
                  <li
                    key={s}
                    className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-4 shadow-subtle"
                  >
                    <div className="rounded-card border border-ink/8 bg-paper/70 p-2">
                      <MushroomShapesDiagram stage={s} />
                    </div>
                    <span className="font-display text-xs font-extrabold tracking-[0.04em] text-teal uppercase">
                      {s}. {STAGE_CAPTIONS[s].tag}
                    </span>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {STAGE_CAPTIONS[s].mushroom}
                    </p>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          {/* 5. Exercise 4 — Construction Line to Finished Cup */}
          <section
            id="cup-shapes"
            aria-labelledby="cup-shapes-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="cup-shapes-heading"
                title="Exercise 4: Construction Line to Finished Cup"
                description="Square both horizontal ovals to one straight centerline so the rim and base stay level and symmetrical."
              />

              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {stages.map((s) => (
                  <li
                    key={s}
                    className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-4 shadow-subtle"
                  >
                    <div className="rounded-card border border-ink/8 bg-paper/70 p-2">
                      <CupShapesDiagram stage={s} />
                    </div>
                    <span className="font-display text-xs font-extrabold tracking-[0.04em] text-teal uppercase">
                      {s}. {STAGE_CAPTIONS[s].tag}
                    </span>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {STAGE_CAPTIONS[s].cup}
                    </p>
                  </li>
                ))}
              </ol>

              <TiltedVsAlignedCup />

              {teacupCard && (
                <div className="grid grid-cols-1 items-center gap-5 rounded-card-lg border border-ink/10 bg-surface p-5 shadow-subtle sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)]">
                  <div className="mx-auto w-full max-w-[180px] overflow-hidden rounded-card border border-ink/8 bg-paper p-2">
                    <DrawingImage
                      image={teacupCard.image}
                      variant="category-preview"
                      eager
                      className="rounded-none p-1"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Badge variant="lavender" size="sm" className="w-fit">
                      Finished Reference
                    </Badge>
                    <h3 className="font-display text-xl font-extrabold text-ink">
                      {teacupCard.title}
                    </h3>
                    <p className="text-sm leading-6 text-ink-secondary">
                      Compare your finished sketch to the reference: the wide
                      rim oval shows the cream inner wall and warm tea, the
                      handle joins just below the lip, and the saucer mirrors
                      the curve of the cup&apos;s base.
                    </p>
                  </div>
                </div>
              )}
            </Container>
          </section>

          {/* 6. Practice task — Two-Oval Rabbit */}
          <section
            id="rabbit-practice"
            aria-labelledby="rabbit-practice-heading"
            className="border-b border-border bg-lavender/30 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="rabbit-practice-heading"
                title="Your Practice Task: Two-Oval Rabbit"
                description="Apply the exact same four stages on your own sketchbook page without tracing finished ink."
              />

              <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-border bg-surface p-5 shadow-subtle md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:p-6">
                <RabbitPracticeDiagram />
                <ol className="flex flex-col gap-2 text-sm leading-6 text-ink-secondary sm:text-base">
                  <li>
                    <strong className="text-ink">1. Light lines:</strong> Draw a
                    wide horizontal body oval and a smaller overlapping head
                    oval.
                  </li>
                  <li>
                    <strong className="text-ink">2. Overlaps:</strong> Stack two
                    long ear ovals on the crown and a small tail circle at the
                    back.
                  </li>
                  <li>
                    <strong className="text-ink">3. Join &amp; erase:</strong>{" "}
                    Trace only the outer silhouette darker and erase the dashed
                    crossings.
                  </li>
                  <li>
                    <strong className="text-ink">4. Finish:</strong> Add one
                    dot eye, a tiny pink nose, and a folded front paw oval.
                  </li>
                </ol>
              </div>
            </Container>
          </section>

          {/* 7. Return links to Easy & subject hubs */}
          <section
            aria-labelledby="shapes-related-heading"
            className="py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="shapes-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              {showNature && (
                <p className="text-sm font-medium text-ink-secondary">
                  Want more organic leaf and mushroom studies?{" "}
                  <Link
                    href="/nature-drawing-ideas"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Explore Nature Drawing Ideas</span>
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
