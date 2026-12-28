import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, ChevronDown, Eraser, Lightbulb } from "lucide-react";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { FilteredDrawingGallery } from "@/components/drawings/filtered-drawing-gallery";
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
import { buildEasyShapeGroups } from "@/lib/easy-groups";
import {
  isHrefEnabled,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("easy-things-to-draw", ACTIVE_MODE);

const BEGINNER_TIPS = [
  {
    title: "Sketch light guide lines first",
    body: "Block out ovals, boxes, or triangles lightly before pressing harder on the outline you want to keep.",
  },
  {
    title: "Erase the hidden overlap line",
    body: "When a cat head meets its body oval, a ring wraps a planet, or two circles form a pear, erase the inner arc tucked behind the front shape so the forms join cleanly.",
  },
  {
    title: "Practice slightly bigger than usual",
    body: "Palm-sized sketches give your wrist room to keep curves like a ghost hem, pencil barrel, or rounded berry smooth.",
  },
] as const;

const MARGIN_SUBJECT_SPECS = [
  {
    id: "happy-ghost",
    hint: "One dome, raised arms, and a wavy hem.",
  },
  {
    id: "five-point-star",
    hint: "Five even dots around a faint circle.",
  },
  {
    id: "open-envelope",
    hint: "Tilted rectangle, open flap, and a note.",
  },
  {
    id: "raindrop-on-grass",
    hint: "One curved grass arc holding a teardrop.",
  },
] as const;

const OVAL_SUBJECT_SPECS = [
  {
    id: "loaf-rabbit",
    label: "Loaf Rabbit",
    how: "Keep the oval low and rounded; add two tilted ears, a tiny fluffy tail on the left, and closed smiling eyes.",
  },
  {
    id: "glazed-doughnut",
    label: "Glazed Doughnut",
    how: "Tuck a smaller oval inside the middle, dip a wavy icing line across the front, and stop once the ring reads.",
  },
  {
    id: "sideways-crab",
    label: "Sideways Crab",
    how: "Keep the shell oval wide, add two dot eyes on short stalks above, then attach two raised claws and three legs per side.",
  },
] as const;

const SKIPPABLE_DETAILS = [
  {
    subject: "Sleepy Tabby Cat",
    skip: "Stripes and tiny fur ticks",
    why: "The wide body oval, round head, triangle ears, and curled tail read as a cat before you add markings.",
  },
  {
    subject: "Glazed Doughnut",
    skip: "Individual sprinkles and shine dots",
    why: "Two nested ovals plus one wavy icing edge already show a doughnut — save sprinkles for a second pass.",
  },
  {
    subject: "Sideways Crab",
    skip: "Edge hatching and cheek blush",
    why: "The flat oval shell, pale belly arc, claws, and legs carry the silhouette cleanly without shading lines.",
  },
  {
    subject: "Happy Ghost",
    skip: "Blue underside fold shading",
    why: "One smooth dome with raised arms and a wavy bottom reads clearly even as plain unshaded line art.",
  },
] as const;

const EASY_FAQS = [
  {
    question: "What can I draw with just a circle?",
    answer:
      "A single circle starts a ringed planet, a sleepy cat head, a spotted mushroom cap, a berry body, or the top dome of a turtle shell. Add one curved line or two small dots to turn the plain circle into a finished sketch.",
  },
  {
    question: "What are the easiest things to draw for complete beginners?",
    answer:
      "Start with one-outline subjects such as a happy ghost contour, then try two-shape overlaps like a smiling strawberry, ringed planet, pear, or short yellow pencil.",
  },
  {
    question: "Which line should I erase when two shapes meet?",
    answer:
      "Keep the outline of the shape closer to you and erase the overlapping segment tucked behind it. On a pear, remove the seam between the small top circle and larger base; on a ringed planet, erase the back arc hidden by the sphere.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Cute Things to Draw",
    description: "Rounded characters, smiling treats, and cozy expressions.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "Roll Easy",
    description: "Open the random drawing generator with Easy preselected.",
    href: "/random-things-to-draw#preset=easy",
    tone: "mint",
  },
  {
    title: "Objects to Draw",
    description: "Everyday shapes, cup angles, and silhouette-to-detail comparisons.",
    href: "/objects-to-draw",
    tone: "yellow",
  },
  {
    title: "How to Draw a Moon",
    description: "Use two circles to sketch a crescent and full moon craters.",
    href: "/guides/how-to-draw-a-moon",
    tone: "lavender",
  },
  {
    title: "Drawing With Basic Shapes",
    description: "Build a cat, plane, and mushroom from familiar shapes.",
    href: "/guides/drawing-with-shapes",
    tone: "mint",
  },
  {
    title: "Hard Things to Draw",
    description: "Ready to stretch? Compare simple starts with hard finishes.",
    href: "/hard-things-to-draw",
    tone: "coral",
  },
  {
    title: "How to Draw a Star",
    description: "Space five even star points and a sparkle using a light guide.",
    href: "/guides/how-to-draw-a-star",
    tone: "yellow",
  },
  {
    title: "Food Drawing Ideas",
    description: "Fruit, snacks, drinks, and bakery treats built from simple shapes.",
    href: "/food-drawing-ideas",
    tone: "coral",
  },
  {
    title: "Pencil Drawing Ideas",
    description: "Practice value scales, soft shading, and simple surface textures.",
    href: "/pencil-drawing-ideas",
    tone: "lavender",
  },
  {
    title: "Animals to Draw",
    description: "Easy pets, birds, and wildlife built from ovals and domes.",
    href: "/animals-to-draw",
    tone: "mint",
  },
];

function formatShapeBadge(shape: string): string {
  return shape
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function EasyThingsToDrawPage() {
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

  const shapesById = new Map<string, readonly string[]>(
    rawDrawings.map((d) => [d.id, d.startingShapes]),
  );
  const easyCards = drawingCards.filter((d) => d.difficulty === "easy");
  const byId = new Map(easyCards.map((c) => [c.id, c]));
  const featured = byId.get("sleepy-tabby-cat") ?? easyCards[0];
  const featuredShapes = featured ? shapesById.get(featured.id) ?? [] : [];

  const marginSubjects = MARGIN_SUBJECT_SPECS.map((spec) => {
    const card = byId.get(spec.id);
    return card ? { card, hint: spec.hint } : null;
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const ovalSubjects = OVAL_SUBJECT_SPECS.map((spec) => {
    const card = byId.get(spec.id);
    return card ? { card, label: spec.label, how: spec.how } : null;
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const showShapesGuide = isHrefEnabled("/guides/drawing-with-shapes", mode);
  const showAnimalsHub = isHrefEnabled("/animals-to-draw", mode);

  const { groups, coverage } = buildEasyShapeGroups(drawingCards, shapesById);

  const enabledRelatedLinks = RELATED_LINKS.filter((item) => {
    const basePath = item.href.split("#")[0] || "/";
    return isHrefEnabled(basePath, mode);
  });

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("easy-things-to-draw")} />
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
            id="easy-intro"
            className="border-b border-border bg-mint/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Easy Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                {coverage.totalEasy > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="mint" size="sm">
                      {coverage.totalEasy} easy{" "}
                      {coverage.totalEasy === 1 ? "sketch" : "sketches"} across{" "}
                      {coverage.categoryCount}{" "}
                      {coverage.categoryCount === 1 ? "subject" : "subjects"}
                    </Badge>
                  </div>
                )}
                <h1 className="font-display font-extrabold text-ink">
                  Easy Things to Draw
                </h1>
                <p className="max-w-[58ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Choose a simple drawing idea by its first shape. Start with a
                  single flowing line, join two circles, or try an easy overlap.
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm font-extrabold">
                  <Link
                    href="/random-things-to-draw#preset=easy"
                    className="inline-flex min-h-9 items-center gap-1.5 text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    <span>Roll an Easy drawing</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  {showShapesGuide ? (
                    <Link
                      href="/guides/drawing-with-shapes"
                      className="inline-flex min-h-9 items-center gap-1.5 text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      <span>Drawing With Basic Shapes</span>
                    </Link>
                  ) : (
                    <Link
                      href="/#how-it-starts"
                      className="inline-flex min-h-9 items-center gap-1.5 text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      <span>See the shape guide</span>
                    </Link>
                  )}
                  {showAnimalsHub && (
                    <Link
                      href="/animals-to-draw"
                      className="inline-flex min-h-9 items-center gap-1.5 text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                    >
                      <span>Animals to Draw</span>
                    </Link>
                  )}
                </div>
              </div>

              {featured && (
                <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-ink/10 bg-surface p-5 shadow-card md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:p-6">
                  <DrawingImage
                    image={featured.image}
                    variant="generator-reference"
                    preload
                    fetchPriority="high"
                    className="mx-auto max-w-[260px] rounded-card border border-border/70 p-3"
                  />
                  <div className="flex flex-col gap-3">
                    <Badge variant="mint" size="sm" className="w-fit">
                      Featured Starter
                    </Badge>
                    <h2 className="font-display text-2xl font-extrabold text-ink">
                      {featured.title}
                    </h2>
                    <p className="text-base leading-6 text-ink-secondary">
                      {featured.startingTip}
                    </p>
                    <p className="flex items-start gap-2 text-sm leading-5 font-medium text-ink">
                      <Eraser
                        className="mt-0.5 size-4 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                      <span>
                        When the smaller head circle overlaps the larger body
                        oval, erase the inner curved seam inside the head before
                        adding ears and stripes.
                      </span>
                    </p>
                    {featuredShapes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {featuredShapes.map((shape) => (
                          <Badge key={shape} variant="yellow" size="sm">
                            {formatShapeBadge(shape)}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Container>
          </section>

          {marginSubjects.length > 0 && (
            <section
              id="margin-sketches"
              aria-labelledby="margin-sketches-heading"
              className="border-b border-border bg-paper py-8 sm:py-10"
            >
              <Container className="flex flex-col gap-5">
                <SectionHeading
                  level={2}
                  id="margin-sketches-heading"
                  title="Small Margin-Sized Warm-Ups"
                  description="Four compact, low-detail ideas small enough to practice beside your notes."
                />
                <ul
                  role="list"
                  className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
                >
                  {marginSubjects.map(({ card, hint }) => (
                    <li
                      key={card.id}
                      className="flex flex-col items-center gap-2.5 rounded-card-lg border border-border bg-surface p-3.5 text-center shadow-subtle"
                    >
                      <div className="w-full max-w-[120px] overflow-hidden rounded-card border border-ink/8 bg-paper p-1.5">
                        <DrawingImage
                          image={card.image}
                          variant="category-preview"
                          eager
                          className="rounded-none p-1"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <h3 className="font-display text-sm leading-5 font-extrabold text-ink sm:text-base">
                          {card.shortTitle}
                        </h3>
                        <p className="text-xs leading-4 text-ink-secondary">
                          {hint}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Container>
            </section>
          )}

          {ovalSubjects.length === 3 && (
            <section
              id="one-oval-three-ways"
              aria-labelledby="one-oval-heading"
              className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <SectionHeading
                    level={2}
                    id="one-oval-heading"
                    title="One Oval, Three Different Drawings"
                    description="Start every card below with the same flat horizontal oval, then change only the attachments."
                  />
                  <div
                    aria-hidden="true"
                    className="inline-flex shrink-0 items-center gap-2 self-start rounded-pill border border-border bg-surface px-3.5 py-2 shadow-subtle sm:self-auto"
                  >
                    <svg
                      viewBox="0 0 64 32"
                      fill="none"
                      className="h-6 w-12"
                    >
                      <ellipse
                        cx="32"
                        cy="16"
                        rx="26"
                        ry="11"
                        fill="#D9F2E8"
                        stroke="#222849"
                        strokeWidth="2.8"
                        strokeDasharray="5 3"
                      />
                    </svg>
                    <span className="text-xs font-extrabold text-ink">
                      Shared starting oval
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {ovalSubjects.map(({ card, label, how }) => (
                    <article
                      key={card.id}
                      className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                    >
                      <div className="flex items-center justify-center gap-3 rounded-card border border-ink/8 bg-paper/70 px-3 py-3">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 64 44"
                          fill="none"
                          className="h-9 w-12 shrink-0"
                        >
                          <ellipse
                            cx="32"
                            cy="22"
                            rx="25"
                            ry="13"
                            fill="#FFF3DB"
                            stroke="#14645D"
                            strokeWidth="2.6"
                            strokeDasharray="5 3"
                          />
                        </svg>
                        <ArrowRight
                          className="size-4 shrink-0 text-teal"
                          aria-hidden="true"
                        />
                        <div className="w-24 shrink-0 overflow-hidden rounded-card-sm border border-ink/8 bg-surface p-1">
                          <DrawingImage
                            image={card.image}
                            variant="category-preview"
                            eager
                            className="rounded-none p-0.5"
                          />
                        </div>
                      </div>
                      <h3 className="font-display text-lg font-extrabold text-ink">
                        {label}
                      </h3>
                      <p className="text-sm leading-5 text-ink-secondary">
                        {how}
                      </p>
                    </article>
                  ))}
                </div>

                {(showShapesGuide || showAnimalsHub) && (
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-ink-secondary">
                    {showShapesGuide && (
                      <Link
                        href="/guides/drawing-with-shapes"
                        className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                      >
                        <span>Practice Drawing With Basic Shapes</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    )}
                    {showAnimalsHub && (
                      <Link
                        href="/animals-to-draw"
                        className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                      >
                        <span>Browse Animals to Draw</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </p>
                )}
              </Container>
            </section>
          )}

          {groups.length > 0 && (
            <section
              aria-label="Easy drawings by starting shape"
              className="py-[var(--section-space)]"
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

          <section
            id="filter-easy"
            aria-labelledby="filter-easy-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="filter-easy-heading"
                title="Filter All Easy Drawings"
                description="Your Easy scope stays locked even when you clear other filters."
              />
              <FilteredDrawingGallery
                drawings={drawingCards}
                categories={categories}
                fixedScope={{ difficulty: "easy" }}
                requireVerifiedTime={mode === "public"}
              />
            </Container>
          </section>

          <section
            id="beginner-tips"
            aria-labelledby="beginner-tips-heading"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-8">
              <div className="flex flex-col gap-5">
                <SectionHeading
                  level={2}
                  id="beginner-tips-heading"
                  title="Beginner Drawing Tips"
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {BEGINNER_TIPS.map((tip) => (
                    <div
                      key={tip.title}
                      className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                    >
                      <Lightbulb className="size-5 text-teal" aria-hidden="true" />
                      <h3 className="font-display text-base font-extrabold text-ink">
                        {tip.title}
                      </h3>
                      <p className="text-sm leading-6 text-ink-secondary">
                        {tip.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                id="skip-details"
                className="flex flex-col gap-4 rounded-card-lg border border-border bg-mint/30 p-5 sm:p-6"
              >
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-xl font-extrabold text-ink">
                    Details You Can Skip at First
                  </h3>
                  <p className="text-sm leading-5 text-ink-secondary">
                    If a drawing looks right as a simple outline, you are already
                    done practicing the shape. Leave these finishing touches for
                    later:
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SKIPPABLE_DETAILS.map((item) => (
                    <div
                      key={item.subject}
                      className="flex flex-col gap-1 rounded-card border border-ink/8 bg-surface p-4 shadow-subtle"
                    >
                      <p className="text-xs font-extrabold tracking-[0.03em] text-teal uppercase">
                        {item.subject}
                      </p>
                      <p className="font-display text-base font-extrabold text-ink">
                        Skip: {item.skip}
                      </p>
                      <p className="text-sm leading-5 text-ink-secondary">
                        {item.why}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Container>
          </section>

          <section
            id="easy-faqs"
            aria-labelledby="easy-faqs-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="easy-faqs-heading"
                title="Beginner Drawing FAQs"
              />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {EASY_FAQS.map((item) => (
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
              </Container>
            </section>
          )}
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
