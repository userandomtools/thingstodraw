import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { FilteredDrawingGallery } from "@/components/drawings/filtered-drawing-gallery";
import { ExpandedGenerator } from "@/components/generator/expanded-generator";
import {
  FiveMinuteChallenge,
  type FiveMinuteChallengeItem,
} from "@/components/home/five-minute-challenge";
import { AppShell } from "@/components/layout/app-shell";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getEnabledCategories } from "@/lib/categories";
import { filterVisibleChallenges, getAllChallenges } from "@/lib/challenges";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import {
  getRouteDefinition,
  isRouteIdLinkEnabled,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  resolveDefaultDrawingId,
  toCatalogIndexEntries,
  toPublicDrawingCards,
  toPublicDrawingDetail,
} from "@/lib/drawings";
import type { DrawingImage, PublicDrawingCard } from "@/types/content";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("random-things-to-draw", ACTIVE_MODE);

const GENERATOR_FAQS = [
  {
    question: "How does this random drawing generator work?",
    answer:
      "Every roll picks one picture from the local Things to Draw Today catalog using a shuffled bag, so you cycle through every matching prompt before seeing a repeat. No external AI service or sign-in is required.",
  },
  {
    question: "Can I get a different idea without changing my filters?",
    answer:
      "Yes. Press Roll Again to move through the rest of your matching pool without repeats, or press Surprise Me to pull from the full catalog while keeping your selected filters intact. Press Previous to step back to an earlier drawing and its filters.",
  },
  {
    question: "Can I get random cute things to draw?",
    answer:
      "Yes. Choose Cozy or Playful under Mood, or filter by Animals, Food, or Fantasy to roll rounded, beginner-friendly prompts.",
  },
  {
    question: "What if I want random things to sketch in a few minutes?",
    answer:
      "Pick a quick preset or a Time chip such as 5 min when verified times are available, or browse the Easy picks below for simple shapes you can start straight away.",
  },
] as const;

export default function RandomThingsToDrawPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleDrawingIds = new Set(rawDrawings.map((d) => d.id));
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const rawChallenges = filterVisibleChallenges(
    getAllChallenges(),
    visibleDrawingIds,
  );

  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const drawingCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const cardById = new Map<string, PublicDrawingCard>(
    drawingCards.map((card) => [card.id, card]),
  );

  const categoryNames = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  ) as Record<string, string>;

  const defaultDrawingId = resolveDefaultDrawingId(rawDrawings, [
    "ringed-planet",
  ]);
  const defaultRaw = rawDrawings.find((d) => d.id === defaultDrawingId);
  const initialDrawing = defaultRaw
    ? toPublicDrawingDetail(defaultRaw, {
        visibleDrawingIds,
        visibleCollectionIds,
      })
    : null;
  const categoryThumbnails = Object.fromEntries(
    categories
      .map((cat) => {
        const card = cardById.get(cat.thumbnailDrawingId);
        return card ? [cat.thumbnailDrawingId, card.image] : null;
      })
      .filter((entry): entry is [string, DrawingImage] => entry !== null),
  ) as Record<string, DrawingImage>;

  const challengeItems: FiveMinuteChallengeItem[] = rawChallenges
    .map((challenge) => {
      const drawing = cardById.get(challenge.drawingId);
      if (!drawing) return null;
      return { challenge, drawing };
    })
    .filter((item): item is FiveMinuteChallengeItem => item !== null);

  // Pick up to 6 distinct static starter examples (spread across subjects)
  // for the server-rendered "What should I draw?" answer section.
  const staticStarterExamples: PublicDrawingCard[] = [];
  const usedExampleCategories = new Set<string>();
  const usedExampleIds = new Set<string>();
  for (const card of drawingCards) {
    if (staticStarterExamples.length >= 6) break;
    if (!usedExampleCategories.has(card.category)) {
      staticStarterExamples.push(card);
      usedExampleCategories.add(card.category);
      usedExampleIds.add(card.id);
    }
  }
  for (const card of drawingCards) {
    if (staticStarterExamples.length >= 6) break;
    if (!usedExampleIds.has(card.id)) {
      staticStarterExamples.push(card);
      usedExampleIds.add(card.id);
    }
  }

  const showEasyLink = isRouteIdLinkEnabled("easy-things-to-draw", mode);
  const showCuteLink = isRouteIdLinkEnabled("cute-things-to-draw", mode);
  const showObjectsLink = isRouteIdLinkEnabled("objects-to-draw", mode);
  const showBoredLink = isRouteIdLinkEnabled("things-to-draw-when-bored", mode);
  const promptGeneratorHref = isRouteIdLinkEnabled(
    "drawing-prompt-generator",
    mode,
  )
    ? getRouteDefinition("drawing-prompt-generator").path
    : null;

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("random-things-to-draw")} />

      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-50 rounded-button bg-ink px-4 py-2.5 text-sm font-bold text-paper shadow-card focus:not-sr-only focus:outline-2 focus:outline-offset-2 focus:outline-yellow"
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
          {/* 1–3. Breadcrumbs, H1, and Expanded Generator */}
          <section
            aria-labelledby="random-page-heading"
            className="border-b border-border bg-mint/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-6">
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-secondary sm:text-sm">
                  <li>
                    <Link
                      href="/"
                      className="underline-offset-4 [@media(hover:hover)]:hover:text-teal [@media(hover:hover)]:hover:underline"
                    >
                      Home
                    </Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="size-3.5" />
                  </li>
                  <li aria-current="page" className="text-ink">
                    Random Things to Draw
                  </li>
                </ol>
              </nav>

              <div className="flex flex-col gap-2">
                <h1
                  id="random-page-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Random Things to Draw
                </h1>
                <p className="max-w-[54ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Roll an illustrated prompt, filter by mood or subject, and
                  start sketching with clear starting shapes.
                </p>
              </div>

              <ExpandedGenerator
                catalogIndex={catalogIndex}
                initialDrawing={initialDrawing}
                categoryThumbnails={categoryThumbnails}
                categories={categories}
                defaultDrawingId={defaultDrawingId}
                requireVerifiedTime={mode === "public"}
              />
            </Container>
          </section>

          {/* 4. Direct "What should I draw?" static choices with starting tips */}
          {staticStarterExamples.length > 0 && (
            <section
              id="what-should-i-draw"
              aria-labelledby="what-should-i-draw-heading"
              className="border-b border-border py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <SectionHeading
                    level={2}
                    id="what-should-i-draw-heading"
                    title="What should I draw?"
                    description="Start with one clear subject below if you prefer picking by eye before rolling."
                  />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-extrabold">
                    <a
                      href="#random-page-heading"
                      className="text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      Back to generator
                    </a>
                    <a
                      href="#examples"
                      className="text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      Browse full pool
                    </a>
                  </div>
                </div>

                <ul
                  role="list"
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {staticStarterExamples.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col gap-1.5 rounded-card border border-border bg-surface p-4 shadow-subtle"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-extrabold text-ink">
                          {item.title}
                        </h3>
                        <span className="shrink-0 text-xs font-bold text-ink-secondary">
                          {categoryNames[item.category] ?? item.category}
                        </span>
                      </div>
                      <p className="text-sm leading-5 text-ink-secondary">
                        {item.startingTip}
                      </p>
                    </li>
                  ))}
                </ul>
              </Container>
            </section>
          )}

          {/* 5. Illustrated drawing examples (static SSR HTML + reusable filter gallery) */}
          <section
            id="examples"
            aria-labelledby="examples-heading"
            className="py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="examples-heading"
                title="Illustrated Drawing Examples"
                description="Browse every prompt in the pool, narrow by style or mood, or save favorites to this device."
              />

              <FilteredDrawingGallery
                drawings={drawingCards}
                categories={categories}
                pageSize={8}
                requireVerifiedTime={mode === "public"}
              />
            </Container>
          </section>

          {/* 6. Creative combination challenges */}
          {challengeItems.length > 0 && (
            <div className="border-t border-border bg-paper-muted/45">
              <FiveMinuteChallenge
                items={challengeItems}
                promptGeneratorHref={promptGeneratorHref}
              />
            </div>
          )}

          {/* 7. How the generator works */}
          <section
            aria-labelledby="how-generator-works-heading"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-4">
              <SectionHeading
                level={2}
                id="how-generator-works-heading"
                title="How the Random Drawing Generator Works"
              />
              <div className="flex flex-col gap-3 text-base leading-7 text-ink-secondary">
                <p>
                  When you ask yourself what should I draw, a single picture is
                  easier to begin than a long list. This random drawing
                  generator picks one illustrated subject at a time, pairs it
                  with basic starting shapes, and stores up to ten previous
                  results (along with the filters used for each roll).
                </p>
                <p>
                  Use this page when you want one focused drawing prompt rather
                  than a multi-object scene composer. Combine subject, mood, and
                  difficulty chips to cycle through matching prompts with no
                  immediate repeats until the pool runs out, or press Surprise
                  Me to pull outside your filters without clearing them.
                  {promptGeneratorHref && (
                    <>
                      {" "}
                      Want a full scene with a place and a twist? Try the{" "}
                      <Link
                        href={promptGeneratorHref}
                        className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                      >
                        Drawing Prompt Generator
                      </Link>
                      .
                    </>
                  )}
                </p>
              </div>
            </Container>
          </section>

          {/* 7. Useful generator questions */}
          <section
            aria-labelledby="generator-faq-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="generator-faq-heading"
                title="Questions About the Generator"
              />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {GENERATOR_FAQS.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base leading-6 font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden [@media(hover:hover)]:hover:bg-paper/60">
                      <span>{item.question}</span>
                      <ChevronDown
                        className="size-5 shrink-0 text-teal transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary sm:text-base">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

          {/* 8. Related drawing collections */}
          {(showEasyLink || showCuteLink || showObjectsLink || showBoredLink) && (
            <section
              aria-labelledby="related-collections-heading"
              className="border-t border-border py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-5">
                <SectionHeading
                  level={2}
                  id="related-collections-heading"
                  title="Related Drawing Collections"
                  description="Prefer browsing by theme instead of rolling?"
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {showEasyLink && (
                    <Link
                      href="/easy-things-to-draw"
                      className="flex items-center justify-between gap-3 rounded-card-lg border border-border bg-mint/55 p-5 shadow-subtle transition-[border-color,box-shadow] [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card"
                    >
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-ink">
                          Easy Things to Draw
                        </h3>
                        <p className="text-sm text-ink-secondary">
                          Simple shapes and a few relaxed lines for beginners.
                        </p>
                      </div>
                      <ArrowRight
                        className="size-5 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                    </Link>
                  )}

                  {showCuteLink && (
                    <Link
                      href="/cute-things-to-draw"
                      className="flex items-center justify-between gap-3 rounded-card-lg border border-border bg-coral/35 p-5 shadow-subtle transition-[border-color,box-shadow] [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card"
                    >
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-ink">
                          Cute Things to Draw
                        </h3>
                        <p className="text-sm text-ink-secondary">
                          Rounded silhouettes, smiling food, and cozy doodles.
                        </p>
                      </div>
                      <ArrowRight
                        className="size-5 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                    </Link>
                  )}

                  {showObjectsLink && (
                    <Link
                      href="/objects-to-draw"
                      className="flex items-center justify-between gap-3 rounded-card-lg border border-border bg-yellow/40 p-5 shadow-subtle transition-[border-color,box-shadow] [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card"
                    >
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-ink">
                          Objects to Draw
                        </h3>
                        <p className="text-sm text-ink-secondary">
                          Everyday items, cup angles, and silhouette studies.
                        </p>
                      </div>
                      <ArrowRight
                        className="size-5 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                    </Link>
                  )}

                  {showBoredLink && (
                    <Link
                      href="/things-to-draw-when-bored"
                      className="flex items-center justify-between gap-3 rounded-card-lg border border-border bg-lavender/60 p-5 shadow-subtle transition-[border-color,box-shadow] [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card"
                    >
                      <div>
                        <h3 className="font-display text-lg font-extrabold text-ink">
                          Things to Draw When Bored
                        </h3>
                        <p className="text-sm text-ink-secondary">
                          Quick sketches and creative challenges for free moments.
                        </p>
                      </div>
                      <ArrowRight
                        className="size-5 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                    </Link>
                  )}
                </div>
              </Container>
            </section>
          )}
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
