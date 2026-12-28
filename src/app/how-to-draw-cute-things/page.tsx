import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo";
import { buildRouteSchemaGraph } from "@/lib/schema";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Pencil } from "lucide-react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import {
  EyePlacementComparison,
  RoundedCornersAndDetail,
  StrawberryStepDiagram,
  type StrawberryExpression,
  type StrawberryStep,
} from "@/components/guides/strawberry-step-diagram";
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
  isHrefEnabled,
  isRouteIdLinkEnabled,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("how-to-draw-cute-things", ACTIVE_MODE);

const STEPS: readonly {
  step: StrawberryStep;
  title: string;
  action: string;
  explanation: string;
  tip: string;
}[] = [
  {
    step: 1,
    title: "Step 1: Draw a rounded triangle",
    action: "Sketch a plump heart-like berry silhouette along a light center guide.",
    explanation: "Softening every corner gives the strawberry a friendly, approachable base before adding details.",
    tip: "Avoid making the bottom point sharp. A broad curved tip reads warmer and softer.",
  },
  {
    step: 2,
    title: "Step 2: Add the leafy crown",
    action: "Layer a crown of rounded leaves across the top edge and add a short curved stem.",
    explanation: "Let the center leaf dip slightly lower so the crown hugs the round upper curve naturally.",
    tip: "Tilt the stem slightly sideways to add personality without changing the berry body.",
  },
  {
    step: 3,
    title: "Step 3: Add eyes and a smile",
    action: "Place two curved eyes slightly below the middle line with a small smile and two blush ovals.",
    explanation: "Lower, wider eye spacing is the single fastest shortcut for making simple shapes look cute.",
    tip: "Keep the mouth small and centered between the eyes so the expression stays calm.",
  },
  {
    step: 4,
    title: "Step 4: Add seeds and finishing details",
    action: "Scatter teardrop seeds around the face, thicken the outer contour, and tint softly.",
    explanation: "Leaving a clear space around the eyes and cheeks keeps the expression readable even at thumbnail size.",
    tip: "Use a soft colored-pencil fill and one small cream highlight near the upper-left curve.",
  },
];

const EXPRESSIONS: readonly { id: StrawberryExpression; label: string; note: string }[] = [
  { id: "happy", label: "Happy", note: "Upward curved eyes and a gentle U-shaped smile." },
  { id: "sleepy", label: "Sleepy", note: "Downward eye arcs for a cozy, resting expression." },
  { id: "surprised", label: "Surprised", note: "Round dot eyes with tiny white highlights and an oval mouth." },
];

const COMMON_MISTAKES = [
  {
    mistake: "Uneven or lopsided eyes",
    fix: "Sketch a faint horizontal guide line just below the center of the berry and measure equal spacing from the vertical center line before darkening either eye.",
  },
  {
    mistake: "Overcrowded face",
    fix: "Keep seeds out of a quiet oval halo around the eyes, blush cheeks, and smile so the expression reads cleanly even at small sizes.",
  },
  {
    mistake: "Sharp, rigid outline corners",
    fix: "Trace the berry and leaves as smooth continuous curves rather than straight polygon edges.",
  },
] as const;

const MATERIALS = [
  "Plain sketchbook paper or any smooth notebook page",
  "One standard graphite pencil for light construction lines",
  "A dark indigo or black pen for final outlines",
  "Soft colored pencils (coral red, mint green, warm yellow)",
] as const;

const GUIDE_FAQS = [
  {
    question: "Can I use these four steps for other cute subjects?",
    answer:
      "Yes. Round the main silhouette, drop the eyes below the middle line, space them slightly wide, and keep extra texture away from the face.",
  },
  {
    question: "What if the strawberry looks stretched or lopsided?",
    answer:
      "Check the light center guide line before darkening the outline, and keep the upper shoulders wider than the soft rounded bottom tip.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Cute Things to Draw",
    description: "Browse more rounded doodles, snacks, and friendly creatures.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "Easy Things to Draw",
    description: "Practice beginner shapes from one outline to simple objects.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
  {
    title: "Random Things to Draw",
    description: "Roll a fresh illustrated prompt to practice these rules.",
    href: "/random-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Food Drawing Ideas",
    description: "Apply rounded shapes and tiny faces to fruit, snacks, and drinks.",
    href: "/food-drawing-ideas",
    tone: "coral",
  },
  {
    title: "Drawing With Basic Shapes",
    description: "Build a cat, paper plane, and mushroom from circles and ovals.",
    href: "/guides/drawing-with-shapes",
    tone: "mint",
  },
  {
    title: "Animals to Draw",
    description: "Try expressive eyes on rounded pets, birds, and woodland creatures.",
    href: "/animals-to-draw",
    tone: "lavender",
  },
];

export default function HowToDrawCuteThingsPage() {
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

  const byId = new Map(drawingCards.map((c) => [c.id, c]));
  const strawberry = byId.get("smiling-strawberry");
  const teacup = byId.get("daisy-teacup");
  const practiceDrawings = ["sleepy-tabby-cat", "happy-ghost", "pocket-dragon"]
    .map((id) => byId.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
  const showCuteLink = isRouteIdLinkEnabled("cute-things-to-draw", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd
        data={buildRouteSchemaGraph("how-to-draw-cute-things", {
          primaryImage: strawberry
            ? {
                imageSrc: strawberry.image.src,
                name: strawberry.title,
                caption: strawberry.image.alt,
                width: strawberry.image.width,
                height: strawberry.image.height,
              }
            : undefined,
        })}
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
          {/* 1. Intro & finished drawing example */}
          <section
            id="lesson-intro"
            className="border-b border-border bg-yellow/25 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "How to Draw Cute Things" },
                ]}
              />

              <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,320px)] md:gap-10">
                <div className="flex flex-col gap-3">
                  <Badge variant="yellow" size="sm" className="w-fit">
                    {mode === "public"
                      ? "Step-by-Step Mini Lesson"
                      : "Draft Mini Lesson · Pending Editorial Review"}
                  </Badge>
                  <h1 className="font-display font-extrabold text-ink">
                    How to Draw Cute Things
                  </h1>
                  <p className="max-w-[50ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                    Learn how simple rounded shapes, lower eye placement, and
                    gentle details turn a basic strawberry into a friendly
                    sketchbook character in four steps.
                  </p>
                  <p className="text-xs font-semibold text-ink-secondary">
                    Published by Things to Draw Today
                  </p>
                </div>

                {strawberry && (
                  <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-card-lg border border-ink/10 bg-surface p-3 shadow-card">
                    <DrawingImage
                      image={strawberry.image}
                      variant="generator-reference"
                      preload
                      fetchPriority="high"
                      className="rounded-none p-2"
                    />
                  </div>
                )}
              </div>
            </Container>
          </section>

          {/* 1b. Same face twice with different eye placement */}
          <section
            id="eye-placement"
            aria-labelledby="eye-placement-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="eye-placement-heading"
                title="Same Face, Two Eye Placements"
                description="Both berries keep the exact same outline and smile. Only the height and spacing of the eyes move relative to the dashed midline."
              />
              <EyePlacementComparison />
            </Container>
          </section>

          {/* 1c. Rounded corners and one expressive detail */}
          <section
            id="rounded-corners-detail"
            aria-labelledby="rounded-corners-detail-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="rounded-corners-detail-heading"
                title="Rounded Corners and One Expressive Detail"
                description="Soften polygon edges into curves, then add just one finishing touch (like two blush ovals) so the face stays uncluttered."
              />
              <RoundedCornersAndDetail />
              {showCuteLink && (
                <p className="text-sm font-medium text-ink-secondary">
                  Ready to try these proportions on animals, snacks, and tiny objects?{" "}
                  <Link
                    href="/cute-things-to-draw"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Browse the Cute Things to Draw gallery</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  .
                </p>
              )}
            </Container>
          </section>

          {/* 2–3. Materials & Core Concept */}
          <section
            id="materials-and-basics"
            className="py-[var(--section-space)]"
          >
            <Container className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle sm:p-6">
                <h2 className="flex items-center gap-2 font-display text-xl font-extrabold text-ink">
                  <Pencil className="size-5 text-teal" aria-hidden="true" />
                  <span>Materials Needed</span>
                </h2>
                <ul className="flex flex-col gap-2 text-sm leading-6 text-ink-secondary">
                  {MATERIALS.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-1 size-4 shrink-0 text-teal" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 rounded-card-lg border border-border bg-mint/45 p-5 shadow-subtle sm:p-6">
                <h2 className="font-display text-xl font-extrabold text-ink">
                  How Simple Shapes Become Cute
                </h2>
                <p className="text-sm leading-6 text-ink-secondary sm:text-base">
                  Cuteness mostly comes from three tiny adjustments: round off
                  sharp angles, keep the face slightly lower and wider than
                  usual, and leave plenty of calm breathing room around the eyes
                  and smile.
                </p>
                {showCuteLink && (
                  <Link
                    href="/cute-things-to-draw"
                    className="mt-auto inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    <span>See more cute drawing examples</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </Container>
          </section>

          {/* 4–7. Four coherent unified-geometry steps */}
          <section
            id="strawberry-steps"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                title="Four-Step Smiling Strawberry"
                description="Every diagram below builds directly on the exact same contour so proportions never shift."
              />

              <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map((item) => (
                  <li
                    key={item.step}
                    className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-4 shadow-subtle"
                  >
                    <div className="rounded-card border border-border/70 bg-paper/45 p-3">
                      <StrawberryStepDiagram
                        step={item.step}
                        label={`${item.title}: ${item.action}`}
                      />
                    </div>
                    <h3 className="font-display text-base leading-6 font-extrabold text-ink">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-5 font-semibold text-ink">
                      {item.action}
                    </p>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {item.explanation}
                    </p>
                    <p className="mt-auto rounded-button bg-mint/55 px-3 py-2 text-xs leading-5 text-ink">
                      <span className="font-bold">Tip:</span> {item.tip}
                    </p>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          {/* 8. Common mistakes */}
          <section
            id="common-mistakes"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading level={2} title="Common Mistakes to Watch For" />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {COMMON_MISTAKES.map((item) => (
                  <div
                    key={item.mistake}
                    className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <h3 className="font-display text-base font-extrabold text-ink">
                      {item.mistake}
                    </h3>
                    <p className="text-sm leading-6 text-ink-secondary">
                      {item.fix}
                    </p>
                  </div>
                ))}
              </div>
            </Container>
          </section>

          {/* 9. Alternative facial expressions */}
          <section
            id="expressions"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                title="Alternative Facial Expressions"
                description="Swap only the eyes and mouth on the exact same strawberry outline."
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {EXPRESSIONS.map((expr) => (
                  <figure
                    key={expr.id}
                    className="flex flex-col items-center gap-3 rounded-card-lg border border-border bg-surface p-4 text-center shadow-subtle"
                  >
                    <StrawberryStepDiagram
                      step={4}
                      expression={expr.id}
                      label={`Smiling Strawberry with ${expr.label.toLowerCase()} expression`}
                      className="max-w-[170px]"
                    />
                    <figcaption className="flex flex-col gap-1">
                      <span className="font-display text-base font-extrabold text-ink">
                        {expr.label}
                      </span>
                      <span className="text-xs leading-5 text-ink-secondary">
                        {expr.note}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </Container>
          </section>

          {/* 10. Apply technique to a teacup */}
          {teacup && (
            <section
              id="teacup-exercise"
              className="border-t border-border py-[var(--section-space)]"
            >
              <Container>
                <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-border bg-lavender/45 p-5 shadow-subtle sm:p-6 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)] md:gap-8">
                  <div className="mx-auto w-full max-w-[240px] overflow-hidden rounded-card border border-ink/10 bg-surface p-2 shadow-card">
                    <DrawingImage
                      image={teacup.image}
                      variant="gallery-thumbnail"
                      eager
                      className="rounded-none p-2"
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <h2 className="font-display text-2xl font-extrabold text-ink">
                      Apply the Technique to a Teacup
                    </h2>
                    <p className="text-base leading-6 text-ink-secondary">
                      Use the exact same rule on this daisy teacup:
                    </p>
                    <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm leading-6 text-ink-secondary">
                      <li>Draw a rounded cup bowl sitting on a wide oval saucer, keeping corners soft.</li>
                      <li>Place the daisy (or two wide curved eyes and blush marks) slightly below the middle of the cup wall.</li>
                      <li>Add only two loose steam curls above the rim so the front stays calm and uncluttered.</li>
                    </ol>
                  </div>
                </div>
              </Container>
            </section>
          )}

          {/* 11. Practice drawings */}
          {practiceDrawings.length > 0 && (
            <section
              id="practice-drawings"
              className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
            >
              <Container className="flex flex-col gap-6">
                <SectionHeading
                  level={2}
                  title="Practice Drawings"
                  description="Try low eye spacing and soft rounded corners on these three companions."
                />
                <InteractiveDrawingGrid
                  drawings={practiceDrawings}
                  categoryNames={categoryNames}
                />
              </Container>
            </section>
          )}

          {/* 12–13. FAQs & Related Collections */}
          <section
            id="guide-faqs"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading level={2} title="Guide FAQs" />
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                {GUIDE_FAQS.map((item) => (
                  <details key={item.question} className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden">
                      <span>{item.question}</span>
                      <ChevronDown className="size-5 shrink-0 text-teal transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary">{item.answer}</p>
                  </details>
                ))}
              </div>
            </Container>
          </section>

          <section
            id="related-collections"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading level={2} title="Related Collections" />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) => isHrefEnabled(item.href, mode))}
              />
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
