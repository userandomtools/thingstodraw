import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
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
import { isRouteIdLinkEnabled, type RouteId } from "@/lib/route-registry";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("guides", ACTIVE_MODE);

interface GuideDirectoryCard {
  routeId: RouteId;
  title: string;
  href: string;
  summary: string;
  tag: string;
  previewImage: string;
  previewAlt: string;
  tone: "mint" | "yellow" | "coral" | "lavender" | "teal";
}

interface GuideGroup {
  id: string;
  heading: string;
  description: string;
  items: readonly GuideDirectoryCard[];
}

const GUIDE_GROUPS: readonly GuideGroup[] = [
  {
    id: "step-by-step",
    heading: "Step-by-Step Drawing Guides",
    description:
      "Start with plain circles, ovals, and balanced landmarks before adding final outlines.",
    items: [
      {
        routeId: "how-to-draw-cute-things",
        title: "How to Draw Cute Things",
        href: "/how-to-draw-cute-things",
        summary:
          "Build a smiling strawberry in four visual steps and compare how low, wide eye placement changes the expression.",
        tag: "Proportions",
        previewImage: "/images/og/how-to-draw-cute-things.png",
        previewAlt: "How to Draw Cute Things preview showing a smiling strawberry and step diagrams",
        tone: "coral",
      },
      {
        routeId: "drawing-with-shapes",
        title: "Drawing With Basic Shapes",
        href: "/guides/drawing-with-shapes",
        summary:
          "Turn circles, ovals, triangles, and cylinders into recognizable cats, planets, mushrooms, and tilted cups.",
        tag: "Fundamentals",
        previewImage: "/images/og/drawing-with-shapes.png",
        previewAlt: "Drawing With Basic Shapes preview showing simple geometric construction stages",
        tone: "yellow",
      },
      {
        routeId: "how-to-draw-a-moon",
        title: "How to Draw a Moon",
        href: "/guides/how-to-draw-a-moon",
        summary:
          "Carve a balanced crescent moon from two overlapping circles, then place foreshortened crater ovals on a full moon.",
        tag: "Space",
        previewImage: "/images/og/how-to-draw-a-moon.png",
        previewAlt: "How to Draw a Moon preview showing crescent and cratered moon steps",
        tone: "lavender",
      },
      {
        routeId: "how-to-draw-a-star",
        title: "How to Draw a Star",
        href: "/guides/how-to-draw-a-star",
        summary:
          "Space five even star points cleanly around a helper circle and pair them with quick four-point sparkles.",
        tag: "Space",
        previewImage: "/images/og/how-to-draw-a-star.png",
        previewAlt: "How to Draw a Star preview showing five-point star construction marks",
        tone: "yellow",
      },
    ],
  },
  {
    id: "sketchbook-and-surfaces",
    heading: "Sketchbook & Surface Guides",
    description:
      "Practical warm-ups for filling a blank page or sketching together on a whiteboard.",
    items: [
      {
        routeId: "what-to-draw-in-a-sketchbook",
        title: "What to Draw in a Sketchbook",
        href: "/guides/what-to-draw-in-a-sketchbook",
        summary:
          "Break blank-page hesitation with one key drawn four ways across a spread: tiny, giant, tilted, and detail-focused.",
        tag: "Sketchbook",
        previewImage: "/images/og/what-to-draw-in-a-sketchbook.png",
        previewAlt: "What to Draw in a Sketchbook preview showing a key study spread",
        tone: "mint",
      },
      {
        routeId: "whiteboard-drawing-ideas",
        title: "Whiteboard Drawing Ideas",
        href: "/guides/whiteboard-drawing-ideas",
        summary:
          "Draw a single-line robot, wipe away one arm to wave, and run a four-turn pass-the-marker game with friends.",
        tag: "Dry-Erase",
        previewImage: "/images/og/whiteboard-drawing-ideas.png",
        previewAlt: "Whiteboard Drawing Ideas preview showing single-line robot pose swap steps",
        tone: "lavender",
      },
    ],
  },
  {
    id: "cards-and-seasonal",
    heading: "Cards & Seasonal Guides",
    description:
      "Simple illustrated layouts you can hand-draw on folded cards, gift tags, and notes.",
    items: [
      {
        routeId: "birthday-card-drawing-ideas",
        title: "Birthday Card Drawing Ideas",
        href: "/guides/birthday-card-drawing-ideas",
        summary:
          "Build a mini cake with candles and clean margin space, plus a quick card-border layout for friends and family.",
        tag: "Card Layout",
        previewImage: "/images/og/birthday-card-drawing-ideas.png",
        previewAlt: "Birthday Card Drawing Ideas preview showing candle cake steps",
        tone: "yellow",
      },
      {
        routeId: "valentines-day-drawing-ideas",
        title: "Valentine's Day Drawing Ideas",
        href: "/guides/valentines-day-drawing-ideas",
        summary:
          "Pair twin cherries, curved heart stems, and a simple friendship flower swap for handmade Valentine notes.",
        tag: "Seasonal",
        previewImage: "/images/og/valentines-day-drawing-ideas.png",
        previewAlt: "Valentine's Day Drawing Ideas preview showing twin cherries and heart motif",
        tone: "coral",
      },
      {
        routeId: "mothers-day-drawing-ideas",
        title: "Mother's Day Drawing Ideas",
        href: "/guides/mothers-day-drawing-ideas",
        summary:
          "Combine a favorite mug, a tucked tulip, and a simple memory border with caregiver-friendly swaps.",
        tag: "Seasonal",
        previewImage: "/images/og/mothers-day-drawing-ideas.png",
        previewAlt: "Mother's Day Drawing Ideas preview showing mug, tulip, and border steps",
        tone: "mint",
      },
    ],
  },
];

const TONE_CLASS: Record<GuideDirectoryCard["tone"], string> = {
  mint: "bg-mint/35 border-teal/20",
  yellow: "bg-yellow/25 border-ink/15",
  coral: "bg-coral/20 border-coral/40",
  lavender: "bg-lavender/45 border-ink/15",
  teal: "bg-mint/45 border-teal/25",
};

export default function GuidesHubPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(
    getVisibleDrawings(mode),
    visibleCollectionIds,
  );
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const activeGroups = GUIDE_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      isRouteIdLinkEnabled(item.routeId, mode),
    ),
  })).filter((group) => group.items.length > 0);

  const totalGuides = activeGroups.reduce(
    (sum, group) => sum + group.items.length,
    0,
  );

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("guides")} />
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
          {/* 1. Hub header & jump pills */}
          <section
            aria-labelledby="guides-hub-heading"
            className="border-b border-border bg-yellow/18 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Guides" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="yellow">{totalGuides} drawing guides</Badge>
                </div>
                <h1
                  id="guides-hub-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Drawing Guides
                </h1>
                <p className="max-w-[60ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Follow clear step-by-step diagrams for simple shapes, cute
                  proportions, moons, stars, sketchbook warm-ups, whiteboards,
                  and handmade cards.
                </p>
              </div>

              <nav aria-label="Guide sections" className="flex flex-wrap gap-2">
                {activeGroups.map((group) => (
                  <a
                    key={group.id}
                    href={`#${group.id}`}
                    className="inline-flex min-h-10 items-center rounded-full border border-ink/15 bg-surface px-4 text-sm font-bold whitespace-nowrap text-ink shadow-subtle transition-colors [@media(hover:hover)]:hover:border-teal [@media(hover:hover)]:hover:text-teal"
                  >
                    {group.heading}
                  </a>
                ))}
              </nav>
            </Container>
          </section>

          {/* 2. Categorized guide cards */}
          {activeGroups.map((group, idx) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-heading`}
              className={`scroll-mt-20 border-b border-border py-[var(--section-space)] sm:scroll-mt-24 ${idx % 2 === 1 ? "bg-paper-muted/35" : "bg-paper"}`}
            >
              <Container className="flex flex-col gap-6">
                <SectionHeading
                  level={2}
                  id={`${group.id}-heading`}
                  title={group.heading}
                  description={group.description}
                />

                <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <li key={item.href} className="min-w-0">
                      <Link
                        href={item.href}
                        className={`group flex h-full flex-col overflow-hidden rounded-card-lg border p-3 shadow-card transition-all duration-[var(--duration-fast)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-teal/55 ${TONE_CLASS[item.tone]}`}
                      >
                        <div className="aspect-[1200/630] w-full overflow-hidden rounded-card border border-ink/10 bg-surface">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.previewImage}
                            alt={item.previewAlt}
                            width={1200}
                            height={630}
                            loading={idx === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-[var(--duration-fast)] [@media(hover:hover)]:group-hover:scale-[1.02]"
                          />
                        </div>

                        <div className="flex flex-1 flex-col gap-2 px-1 pt-4 pb-1">
                          <span className="font-display text-xs font-extrabold tracking-[0.04em] text-teal uppercase">
                            {item.tag}
                          </span>
                          <h3 className="font-display text-lg leading-snug font-extrabold text-ink">
                            {item.title}
                          </h3>
                          <p className="text-sm leading-6 text-ink-secondary">
                            {item.summary}
                          </p>
                          <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-extrabold text-teal whitespace-nowrap">
                            <span>Open guide</span>
                            <ArrowRight
                              className="size-4 transition-transform duration-[var(--duration-fast)] [@media(hover:hover)]:group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Container>
            </section>
          ))}

          {/* 3. Next steps back into discovery */}
          <section
            aria-labelledby="guides-next-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-1">
                <h2
                  id="guides-next-heading"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  Ready to pick your next subject?
                </h2>
                <p className="max-w-[54ch] text-sm leading-6 text-ink-secondary sm:text-base">
                  Browse every subject gallery and collection, or roll one
                  random illustrated idea right now.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/explore"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-button border border-ink/15 bg-surface px-5 text-sm font-extrabold whitespace-nowrap text-ink shadow-subtle transition-colors [@media(hover:hover)]:hover:border-teal [@media(hover:hover)]:hover:text-teal"
                >
                  <span>Explore All Ideas</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/random-things-to-draw"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-button bg-teal px-5 text-sm font-extrabold whitespace-nowrap text-paper shadow-subtle transition-colors [@media(hover:hover)]:hover:bg-teal-hover"
                >
                  <span>Random Drawing Generator</span>
                </Link>
              </div>
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
