import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, ChevronDown, Eye, Pencil, Sparkles } from "lucide-react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { BoredQuickPicker } from "@/components/home/bored-quick-picker";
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
import {
  buildBoredExercises,
  type BoredSpaceBand,
} from "@/lib/bored-activities";
import { getEnabledCategories } from "@/lib/categories";
import { filterVisibleChallenges, getAllChallenges } from "@/lib/challenges";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import { isHrefEnabled } from "@/lib/route-registry";
import {
  getVisibleDrawings,
  resolveDefaultDrawingId,
  toCatalogIndexEntries,
  toPublicDrawingCards,
  toPublicDrawingDetail,
} from "@/lib/drawings";
import type { PublicDrawingCard } from "@/types/content";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("things-to-draw-when-bored", ACTIVE_MODE);

const AROUND_YOU = [
  "A mug or water bottle resting near your hand",
  "Your favorite pen, highlighter, or stubby pencil",
  "Keys, headphones, or a crumpled sticky note",
  "The view directly past the edge of your window",
] as const;

const CLASS_BREAK_DRILLS = [
  {
    title: "Diagonal shading box",
    step: "Draw a small square and fill it with parallel slanted lines from light to dark without lifting far from the page.",
  },
  {
    title: "One-line corner border",
    step: "Start at the bottom corner of a notebook margin and chain small loops, leaves, or stairs along the edge.",
  },
  {
    title: "Three quiet windows",
    step: "Sketch three little rectangles in a row; add a moon in one, a curtain line in the next, and leave the third open.",
  },
  {
    title: "Simple leaf stem",
    step: "Pull one gentle curve and add five alternating teardrop leaves along both sides, getting smaller toward the tip.",
  },
] as const;

const SPACE_SECTIONS: readonly {
  band: BoredSpaceBand;
  heading: string;
  description: string;
  badgeVariant: "mint" | "yellow" | "lavender";
}[] = [
  {
    band: "margin",
    heading: "Notebook Margin",
    description: "Small single-subject sketches that fit in a couple of inches beside your notes.",
    badgeVariant: "mint",
  },
  {
    band: "corner",
    heading: "Half-Page Corner",
    description: "Quick clusters or observed desk objects with room for two or three shapes.",
    badgeVariant: "yellow",
  },
  {
    band: "full-page",
    heading: "Full Page",
    description: "Imaginative mini-scenes and scale swaps when you want to spread out.",
    badgeVariant: "lavender",
  },
];

const BORED_FAQS = [
  {
    question: "What can I draw when I have no ideas?",
    answer:
      "Try a two-minute observed object exercise: pick the closest mug, pen, or pair of keys without searching online. Draw its largest outer shape lightly first, add one crease or handle to identify it, and stop as soon as the silhouette reads clearly.",
  },
  {
    question: "How do I keep a quick sketch from stalling out?",
    answer:
      "Pick a prompt that names both a first mark and a clear finish condition, like drawing three ghost arches and stopping once each has a different face.",
  },
  {
    question: "Where are the drawing games for two people?",
    answer:
      "Collaborative games and two-object mashups live on Fun Things to Draw so this page stays focused on quick solo sketches.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Quick Roll",
    description: "Open the random drawing generator with short or easy picks.",
    href: "/random-things-to-draw#preset=easy",
    tone: "mint",
  },
  {
    title: "Fun Things to Draw",
    description: "Two-object mashups and collaborative drawing games.",
    href: "/fun-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Cool Things to Draw",
    description: "Shading tricks, motion loops, and 3D-looking shapes.",
    href: "/cool-things-to-draw",
    tone: "lavender",
  },
  {
    title: "Drawing Prompt Generator",
    description: "Combine a subject, setting, and twist into a full scene.",
    href: "/drawing-prompt-generator",
    tone: "coral",
  },
  {
    title: "Fantasy Drawing Ideas",
    description: "Break dragons, potion bottles, and cottages into quick shapes.",
    href: "/fantasy-drawing-ideas",
    tone: "yellow",
  },
  {
    title: "Objects to Draw",
    description: "Turn everyday desk and kitchen items into fast angle sketches.",
    href: "/objects-to-draw",
    tone: "mint",
  },
  {
    title: "What to Draw in a Sketchbook",
    description: "One open key spread from three observed angles to three invented keys.",
    href: "/guides/what-to-draw-in-a-sketchbook",
    tone: "yellow",
  },
];

export default function ThingsToDrawWhenBoredPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const visibleDrawingIds = new Set(rawDrawings.map((d) => d.id));
  const visibleChallenges = filterVisibleChallenges(
    getAllChallenges(),
    visibleDrawingIds,
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const drawingCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const cardById = new Map<string, PublicDrawingCard>(
    drawingCards.map((card) => [card.id, card]),
  );
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const defaultId = resolveDefaultDrawingId(rawDrawings, [
    "short-yellow-pencil",
  ]);
  const defaultRaw = rawDrawings.find((d) => d.id === defaultId);
  const initialDrawing = defaultRaw
    ? toPublicDrawingDetail(defaultRaw, {
        visibleDrawingIds,
        visibleCollectionIds,
      })
    : null;

  const { exercises, totalExercises, uniqueReferenceCount } =
    buildBoredExercises(visibleDrawingIds, visibleChallenges);

  const quickRollHref =
    mode === "preview"
      ? "/random-things-to-draw#preset=quick"
      : "/random-things-to-draw#preset=easy";

  const enabledRelatedLinks = RELATED_LINKS.map((item) =>
    item.title === "Quick Roll" ? { ...item, href: quickRollHref } : item,
  ).filter((item) => {
    const basePath = item.href.split("#")[0] || "/";
    return isHrefEnabled(basePath, mode);
  });

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("things-to-draw-when-bored")} />
      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-50 rounded-button bg-ink px-4 py-2.5 text-sm font-bold text-paper focus:not-sr-only"
      >
        Skip to main content
      </a>

      <AppShell
        catalogIndex={catalogIndex}
        initialDetails={initialDrawing ? [initialDrawing] : []}
        categories={categories}
        categoryNames={categoryNames}
        contentMode={mode}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          <section
            id="bored-intro"
            className="border-b border-border bg-mint/30 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Things to Draw When Bored" },
                ]}
              />
              <div className="flex flex-col gap-2">
                <Badge variant="mint" size="sm" className="w-fit">
                  {totalExercises} solo exercises · {uniqueReferenceCount}{" "}
                  unique{" "}
                  {uniqueReferenceCount === 1 ? "reference" : "references"}
                </Badge>
                <h1 className="font-display font-extrabold text-ink">
                  Things to Draw When Bored
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Pick a short sketch for the page space you have. Give a ghost
                  three moods, sketch the nearest mug, or turn a cup into a tiny
                  house.
                </p>
                <p className="flex max-w-[60ch] items-start gap-2 rounded-card border border-teal/20 bg-surface/80 px-3.5 py-2.5 text-sm leading-5 font-medium text-ink shadow-subtle">
                  <Pencil
                    className="mt-0.5 size-4 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-extrabold">Pencil-only starter:</strong>{" "}
                    Draw two parallel slanted lines, close the top with a short
                    eraser band and the bottom with a triangle tip, add three
                    light grain ticks, and stop.
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-extrabold">
                  <Link
                    href={quickRollHref}
                    className="inline-flex min-h-9 items-center gap-1.5 text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    <span>Open Quick Roll</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  {isHrefEnabled("/fun-things-to-draw", mode) && (
                    <Link
                      href="/fun-things-to-draw"
                      className="inline-flex min-h-9 items-center gap-1.5 text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      <span>Looking for group games? Try Fun</span>
                    </Link>
                  )}
                </div>
              </div>

              <BoredQuickPicker
                catalogIndex={catalogIndex}
                initialDrawing={initialDrawing}
                defaultDrawingId={defaultId}
                requireVerifiedTime={mode === "public"}
              />
            </Container>
          </section>

          <section
            id="quick-exercises"
            aria-labelledby="quick-exercises-heading"
            className="py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-8">
              <SectionHeading
                level={2}
                id="quick-exercises-heading"
                title="Quick Sketch Challenges by Page Space"
                description="Grouped from small notebook margins up to a full sheet. Cards with a picture show the matching reference; the rest are labeled text-only ideas."
              />

              {SPACE_SECTIONS.map((space) => {
                const groupItems = exercises.filter(
                  (item) => item.spaceBand === space.band,
                );
                if (groupItems.length === 0) return null;
                return (
                  <div
                    key={space.band}
                    className="flex flex-col gap-4"
                  >
                    <div className="flex flex-col gap-1">
                      <h3 className="font-display text-xl font-extrabold text-ink">
                        {space.heading}
                      </h3>
                      <p className="text-sm text-ink-secondary">
                        {space.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {groupItems.map((item) => {
                        const refCard = item.drawingId
                          ? cardById.get(item.drawingId) ?? null
                          : null;
                        return (
                          <article
                            key={item.id}
                            className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle sm:flex-row sm:items-start sm:gap-4"
                          >
                            {refCard ? (
                              <div className="w-20 shrink-0 overflow-hidden rounded-card border border-ink/10 bg-paper p-1.5">
                                <DrawingImage
                                  image={refCard.image}
                                  variant="category-preview"
                                  className="rounded-none p-0.5"
                                />
                              </div>
                            ) : null}
                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant={space.badgeVariant} size="sm">
                                  {space.heading}
                                </Badge>
                                <Badge variant="neutral" size="sm">
                                  {refCard
                                    ? `Reference: ${refCard.shortTitle}`
                                    : "Text-only idea"}
                                </Badge>
                              </div>
                              <h4 className="font-display text-lg leading-6 font-extrabold text-ink">
                                {item.title}
                              </h4>
                              <p className="text-sm leading-5 text-ink">
                                <span className="font-bold">First mark:</span>{" "}
                                {item.firstMark}
                              </p>
                              <p className="text-sm leading-5 text-ink-secondary">
                                <span className="font-bold text-ink">
                                  Done when:
                                </span>{" "}
                                {item.finishCondition}
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </Container>
          </section>

          <section
            id="class-breaks"
            aria-labelledby="class-breaks-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="class-breaks-heading"
                eyebrow={
                  <Badge variant="mint" size="sm">
                    Text-Only · Quiet Practice
                  </Badge>
                }
                title="Quiet Sketches for Class Breaks"
                description="Silent pencil-only drills designed for a small margin during a break — no extra tools or reference photos needed."
              />
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CLASS_BREAK_DRILLS.map((drill) => (
                  <li
                    key={drill.title}
                    className="flex flex-col gap-1 rounded-card border border-border bg-surface p-4 shadow-subtle"
                  >
                    <p className="font-display text-base font-extrabold text-ink">
                      {drill.title}
                    </p>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {drill.step}
                    </p>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          <section
            id="around-you"
            aria-labelledby="around-you-heading"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="around-you-heading"
                eyebrow={
                  <Badge
                    variant="neutral"
                    icon={<Eye className="size-3.5" aria-hidden="true" />}
                  >
                    No Reference Needed
                  </Badge>
                }
                title="Draw Something Around You"
                description="Look up from the screen and pick one nearby subject to observe directly:"
              />
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AROUND_YOU.map((idea) => (
                  <li
                    key={idea}
                    className="flex items-start gap-2.5 rounded-card border border-border bg-surface p-4 text-sm font-semibold text-ink shadow-subtle"
                  >
                    <Sparkles
                      className="mt-0.5 size-4 shrink-0 text-teal"
                      aria-hidden="true"
                    />
                    <span>{idea}</span>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          <section
            id="bored-faqs"
            aria-labelledby="bored-faqs-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="bored-faqs-heading"
                title="Boredom Sketching FAQs"
              />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {BORED_FAQS.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <ChevronDown
                        className="size-5 shrink-0 text-teal transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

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
                {isHrefEnabled("/easy-things-to-draw", mode) && (
                  <p className="text-sm font-medium text-ink-secondary">
                    Want simple low-effort shapes to warm up first?{" "}
                    <Link
                      href="/easy-things-to-draw"
                      className="font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      Browse Easy Things to Draw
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
