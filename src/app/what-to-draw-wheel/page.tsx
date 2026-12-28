import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";
import {
  CollectionLinksRow,
  type RelatedCollectionLink,
} from "@/components/home/collection-links-row";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { WhatToDrawWheel } from "@/components/wheel/what-to-draw-wheel";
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
export const metadata: Metadata = buildPageMetadata(
  "what-to-draw-wheel",
  ACTIVE_MODE,
);

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Random Things to Draw",
    description: "Filter by subject, style, or mood and roll one card at a time.",
    href: "/random-things-to-draw",
    tone: "mint",
  },
  {
    title: "Drawing Prompt Generator",
    description: "Combine a subject, place, and twist into a full written scene.",
    href: "/drawing-prompt-generator",
    tone: "lavender",
  },
  {
    title: "Fun Things to Draw",
    description: "Drawing games, mashups, and challenges for groups or solo warm-ups.",
    href: "/fun-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Things to Draw When Bored",
    description: "Short pencil-only drills sorted by page space.",
    href: "/things-to-draw-when-bored",
    tone: "coral",
  },
  {
    title: "Whiteboard Drawing Ideas",
    description: "Single-line robot pose swap and pass-the-marker group relay.",
    href: "/guides/whiteboard-drawing-ideas",
    tone: "lavender",
  },
];

export default function WhatToDrawWheelPage() {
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

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("what-to-draw-wheel")} />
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
          <section
            aria-labelledby="wheel-page-heading"
            className="border-b border-border bg-yellow/25 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-6">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "What to Draw Wheel" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <h1
                  id="wheel-page-heading"
                  className="font-display font-extrabold text-ink"
                >
                  What to Draw Wheel
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Spin a customizable shortlist of published drawings, see your
                  first mark immediately, and remove winners as you go.
                </p>
              </div>

              <WhatToDrawWheel
                catalogIndex={catalogIndex}
                drawingCards={drawingCards}
                categoryNames={categoryNames}
              />
            </Container>
          </section>

          <section
            aria-labelledby="how-wheel-works-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-4">
              <SectionHeading
                level={2}
                id="how-wheel-works-heading"
                title="How to Use the Drawing Wheel"
              />
              <ul className="flex flex-col gap-2.5 text-sm leading-6 text-ink-secondary sm:text-base">
                <li>
                  <strong className="font-bold text-ink">
                    Build your shortlist:
                  </strong>{" "}
                  Start with six subjects across the catalog, remove anything you
                  have already sketched, or add favorites up to 12 wedges.
                </li>
                <li>
                  <strong className="font-bold text-ink">
                    Eliminate winners cleanly:
                  </strong>{" "}
                  After each spin, press Remove Winner so the next round narrows
                  your list — or press Undo to put it right back.
                </li>
                <li>
                  <strong className="font-bold text-ink">
                    Share turns with a group:
                  </strong>{" "}
                  Switch on Group Turns for 2 to 8 players so the wheel announces
                  who draws each landed prompt.
                </li>
              </ul>
            </Container>
          </section>

          <section
            aria-labelledby="wheel-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="wheel-related-heading"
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
