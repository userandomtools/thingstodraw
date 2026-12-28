import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  PassTheMarkerSequence,
  WhiteboardMistakePair,
  WhiteboardRobotSequence,
} from "@/components/guides/whiteboard-diagrams";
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
import { getVisibleDrawings, toCatalogIndexEntries } from "@/lib/drawings";
import { isHrefEnabled } from "@/lib/route-registry";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata(
  "whiteboard-drawing-ideas",
  ACTIVE_MODE,
);

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Fun Things to Draw",
    description: "One-line doodles, mashups, and drawing games for groups.",
    href: "/fun-things-to-draw",
    tone: "yellow",
  },
  {
    title: "What to Draw Wheel",
    description: "Spin an editable drawing shortlist when taking turns with friends.",
    href: "/what-to-draw-wheel",
    tone: "mint",
  },
  {
    title: "Easy Things to Draw",
    description: "Quick beginner shapes suited to thick dry-erase markers.",
    href: "/easy-things-to-draw",
    tone: "coral",
  },
  {
    title: "Drawing With Basic Shapes",
    description: "Lock proportions with ovals, triangles, and construction lines.",
    href: "/guides/drawing-with-shapes",
    tone: "lavender",
  },
  {
    title: "Things to Draw When Bored",
    description: "Short solo doodles for study breaks and blank margins.",
    href: "/things-to-draw-when-bored",
    tone: "mint",
  },
];

export default function WhiteboardDrawingIdeasPage() {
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

  const showWheel = isHrefEnabled("/what-to-draw-wheel", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd
        data={buildRouteSchemaGraph("whiteboard-drawing-ideas", {
          breadcrumbs: [
            { name: "Home", path: "/" },
            {
              name: "Whiteboard Drawing Ideas",
              path: "/guides/whiteboard-drawing-ideas",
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
          {/* 1. Three-frame single-line robot pose swap above the fold */}
          <section
            aria-labelledby="whiteboard-heading"
            className="border-b border-border bg-lavender/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Whiteboard Drawing Ideas" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <Badge variant="lavender" className="self-start">
                  Dry-erase marker guide
                </Badge>
                <h1
                  id="whiteboard-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Whiteboard Drawing Ideas
                </h1>
                <p className="max-w-[60ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Draw a blocky single-line robot, wipe away just one arm, and
                  redraw it raised to wave. Whiteboards work best when you keep
                  the main silhouette locked and move only one section at a
                  time.
                </p>
              </div>

              <WhiteboardRobotSequence />
            </Container>
          </section>

          {/* 2. Quick marker notes */}
          <section
            id="why-single-line"
            aria-labelledby="why-single-line-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
                <h2
                  id="why-single-line-heading"
                  className="font-display text-xl font-extrabold text-ink"
                >
                  Why One Continuous Line Works
                </h2>
                <p className="text-sm leading-6 text-ink-secondary">
                  Thick dry-erase tips blur small details fast. Closing the
                  head, neck, torso, arms, and legs in one steady outline leaves
                  crisp corners and lets you stop cleanly after adding just two
                  dot eyes, a mouth line, and one chest box.
                </p>
              </div>

              <div className="flex flex-col gap-2 rounded-card-lg border border-border bg-mint/25 p-5 shadow-subtle">
                <h2 className="font-display text-xl font-extrabold text-ink">
                  Swap a Second Color for Motion
                </h2>
                <p className="text-sm leading-6 text-ink-secondary">
                  Keep the original robot in dark indigo marker and pick a
                  second color (teal or coral) for the redrawn arm and motion
                  ticks. Everyone glancing at the board sees the change at once.
                </p>
              </div>
            </Container>
          </section>

          {/* 3. Common mistake */}
          <section
            id="common-mistake"
            aria-labelledby="whiteboard-mistake-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="whiteboard-mistake-heading"
                title="Common Mistake: Wiping Too Much"
                description="Use the corner of the eraser to clear one joint instead of restarting the whole robot."
              />
              <WhiteboardMistakePair />
            </Container>
          </section>

          {/* 4. Group pass-the-marker exercise */}
          <section
            id="pass-the-marker"
            aria-labelledby="pass-the-marker-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="pass-the-marker-heading"
                title="Group Exercise: Pass the Marker"
                description="Each person gets one move only: draw the base, change one joint, add one prop, or swap the mood. Use a fresh color for every turn."
              />
              <PassTheMarkerSequence />
              {showWheel && (
                <p className="text-sm font-medium text-ink-secondary">
                  Need help picking whose turn comes next or what prop to add?{" "}
                  <Link
                    href="/what-to-draw-wheel"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Spin the What to Draw Wheel</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  .
                </p>
              )}
            </Container>
          </section>

          {/* 5. Keep Exploring */}
          <section
            aria-labelledby="whiteboard-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="whiteboard-related-heading"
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