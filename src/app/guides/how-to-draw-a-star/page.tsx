import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo";
import { buildRouteSchemaGraph } from "@/lib/schema";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ConstellationDiagram,
  SparkleDiagram,
  StarStepDiagram,
  UnevenVsBalancedStar,
  type StarStep,
} from "@/components/guides/star-step-diagram";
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
} from "@/lib/drawings";
import { isHrefEnabled } from "@/lib/route-registry";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("how-to-draw-a-star", ACTIVE_MODE);

const STAR_STEPS: readonly {
  step: Exclude<StarStep, "final">;
  title: string;
  action: string;
  explanation: string;
  tip: string;
}[] = [
  {
    step: 1,
    title: "Mark five dots in order",
    action: "Sketch a light circle and place five evenly spaced dots around it.",
    explanation:
      "Think of a clock face: put 1 at 12 o'clock, 3 near 2 o'clock, 5 near 5 o'clock, 2 near 7 o'clock, and 4 near 10 o'clock so your drawing order (1 → 2 → 3 → 4 → 5 → 1) stays balanced.",
    tip: "Rotate the paper slightly if straight diagonal strokes feel easier toward you.",
  },
  {
    step: 2,
    title: "Pull the five crossing lines",
    action: "Connect dot 1 → 2 → 3 → 4 → 5 → 1 in one steady rhythm.",
    explanation:
      "Every crossing meets neatly inside the center to form a crisp upside-down pentagon.",
    tip: "Aim straight for the next dot rather than watching the middle of your pencil.",
  },
  {
    step: 3,
    title: "Clean up the center pentagon",
    action: "Trace only the outer ten edges darker so the center stands apart.",
    explanation:
      "In this frame the outer circle is already gone and the dashed inner pentagon marks the last lines to erase with a soft eraser.",
    tip: "Soften each point slightly to match a friendly hand-drawn sketchbook look.",
  },
];

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "How to Draw a Moon",
    description: "Two-circle crescent lesson, full moon craters, and reflection challenge.",
    href: "/guides/how-to-draw-a-moon",
    tone: "yellow",
  },
  {
    title: "Space Drawing Ideas",
    description: "Planets, rockets, moons, and sky-observing sketches.",
    href: "/space-drawing-ideas",
    tone: "lavender",
  },
  {
    title: "Easy Things to Draw",
    description: "Simple geometric warm-ups built from circles and triangles.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
];

export default function HowToDrawAStarPage() {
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

  const showSpaceHub = isHrefEnabled("/space-drawing-ideas", mode);
  const showMoonGuide = isHrefEnabled("/guides/how-to-draw-a-moon", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd
        data={buildRouteSchemaGraph("how-to-draw-a-star", {
          breadcrumbs: showSpaceHub
            ? [
                { name: "Home", path: "/" },
                { name: "Space Drawing Ideas", path: "/space-drawing-ideas" },
                { name: "How to Draw a Star", path: "/guides/how-to-draw-a-star" },
              ]
            : [
                { name: "Home", path: "/" },
                { name: "How to Draw a Star", path: "/guides/how-to-draw-a-star" },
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
          {/* 1. Breadcrumbs, H1 & side-by-side finished star + sparkle */}
          <section
            aria-labelledby="star-guide-heading"
            className="border-b border-border bg-yellow/25 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={
                  showSpaceHub
                    ? [
                        { label: "Home", href: "/" },
                        {
                          label: "Space Drawing Ideas",
                          href: "/space-drawing-ideas",
                        },
                        { label: "How to Draw a Star" },
                      ]
                    : [
                        { label: "Home", href: "/" },
                        { label: "How to Draw a Star" },
                      ]
                }
              />

              <div className="flex flex-col gap-2">
                <Badge variant="lavender" className="self-start">
                  Five-point &amp; sparkle lesson
                </Badge>
                <h1
                  id="star-guide-heading"
                  className="font-display font-extrabold text-ink"
                >
                  How to Draw a Star
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Use one light circle to keep all five star points even, then
                  practice a quick rounded four-point sparkle on a plus guide.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-ink/10 bg-surface p-5 text-center shadow-card">
                  <StarStepDiagram step="final" />
                  <figcaption className="flex flex-col gap-0.5">
                    <span className="font-display text-lg font-extrabold text-ink">
                      Five-Point Star
                    </span>
                    <span className="text-xs font-semibold text-ink-secondary">
                      Warm yellow fill, dark indigo outline, five orange center
                      lines, and a small cream highlight
                    </span>
                  </figcaption>
                </figure>

                <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-ink/10 bg-surface p-5 text-center shadow-card">
                  <SparkleDiagram />
                  <figcaption className="flex flex-col gap-0.5">
                    <span className="font-display text-lg font-extrabold text-ink">
                      Rounded Four-Point Sparkle
                    </span>
                    <span className="text-xs font-semibold text-ink-secondary">
                      Simple plus-sign guide with four inward curves
                    </span>
                  </figcaption>
                </figure>
              </div>
            </Container>
          </section>

          {/* 2. Three registered five-point star steps */}
          <section
            id="star-steps"
            aria-labelledby="star-steps-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="star-steps-heading"
                title="Five-Point Star in Three Steps"
                description="Every diagram below reuses the exact same regular pentagram vertex coordinates."
              />

              <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {STAR_STEPS.map((item) => (
                  <li
                    key={item.step}
                    className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <div className="rounded-card border border-ink/8 bg-paper/70 p-2">
                      <StarStepDiagram
                        step={item.step}
                        className="max-w-[200px]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <span className="font-display text-xs font-extrabold tracking-[0.05em] text-teal uppercase">
                        Step {item.step}
                      </span>
                      <h3 className="font-display text-lg font-extrabold text-ink">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-5 font-semibold text-ink">
                        {item.action}
                      </p>
                      <p className="text-sm leading-5 text-ink-secondary">
                        {item.explanation}
                      </p>
                      <p className="mt-1 rounded-card-sm bg-mint/40 px-3 py-2 text-xs leading-4 font-semibold text-ink">
                        Tip: {item.tip}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Container>
          </section>

          {/* 3. Uneven-arm repair */}
          <section
            id="uneven-arm-repair"
            aria-labelledby="uneven-arm-repair-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="uneven-arm-repair-heading"
                title="How to Fix Uneven Star Arms"
                description="Use a single light guide circle so every arm stops at the exact same distance from center."
              />
              <UnevenVsBalancedStar />
            </Container>
          </section>

          {/* 4. Constellation exercise */}
          <section
            id="constellation-exercise"
            aria-labelledby="constellation-exercise-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="constellation-exercise-heading"
                title="Constellation Exercise"
                description="Turn simple sparkles into a dipper-style star group by mixing sizes and adding dashed lines."
              />

              <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-border bg-surface p-5 shadow-subtle md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:p-6">
                <ConstellationDiagram />
                <div className="flex flex-col gap-2.5 text-sm leading-6 text-ink-secondary sm:text-base">
                  <p className="font-display text-lg font-extrabold text-ink">
                    Seven-Star Dipper Pattern
                  </p>
                  <p>
                    Plot four slightly crooked dots for the bowl and three
                    trailing dots for the handle. Vary star size between big,
                    medium, and tiny dots so the pattern looks lively rather
                    than stamped.
                  </p>
                  <p>
                    Connect them with light dashed lines so the stars remain the
                    brightest marks on the page.
                  </p>
                </div>
              </div>
            </Container>
          </section>

          {/* 5. Back to Moon & Space */}
          <section
            aria-labelledby="star-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="star-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              {showMoonGuide && (
                <p className="text-sm font-medium text-ink-secondary">
                  Want to pair your stars with a crescent or full moon?{" "}
                  <Link
                    href="/guides/how-to-draw-a-moon"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Open How to Draw a Moon</span>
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
