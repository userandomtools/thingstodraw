import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  BluntVsTaperedTips,
  CrescentMoonStepDiagram,
  FullMoonDiagram,
  MoonReflectionDiagram,
  type CrescentStep,
} from "@/components/guides/moon-step-diagram";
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
import {
  buildRouteMetadata,
  getCanonicalUrl,
  getRouteDefinition,
  isHrefEnabled,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";

const ACTIVE_MODE = resolveContentMode();
const PAGE_ROUTE = getRouteDefinition("how-to-draw-a-moon");
const PAGE_URL = getCanonicalUrl(PAGE_ROUTE);
const PAGE_TITLE = "How to Draw a Moon – Crescent and Full Moon";
const PAGE_DESCRIPTION =
  "Use two circles to draw a crescent, then build a full moon with simple crater shapes.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("how-to-draw-a-moon", ACTIVE_MODE),
  openGraph: {
    type: "article",
    locale: "en_US",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/images/branding/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/images/branding/og-image.png"],
  },
};

const STRUCTURED_DATA = [
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
      {
        "@type": "ListItem",
        position: 2,
        name: "How to Draw a Moon",
        item: PAGE_URL,
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    mainEntityOfPage: PAGE_URL,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_ORIGIN,
    },
  },
];

const CRESCENT_STEPS: readonly {
  step: Exclude<CrescentStep, "final">;
  title: string;
  action: string;
  explanation: string;
  tip: string;
}[] = [
  {
    step: 1,
    title: "Draw the outer circle",
    action: "Sketch one light circle around a vertical guideline.",
    explanation:
      "Using a light pencil pressure here keeps erasing simple once the crescent cutout is placed.",
    tip: "Trace around a coin or bottle cap if freehand circles feel tricky.",
  },
  {
    step: 2,
    title: "Overlap an offset circle",
    action: "Add a slightly smaller circle shifted up and to the right.",
    explanation:
      "The wider the shift between the two centers, the plumper your crescent moon becomes.",
    tip: "Slide the second circle farther out for a thin sliver, or closer in for a fuller moon.",
  },
  {
    step: 3,
    title: "Erase the inner overlap",
    action: "Darken only the curved outer slice and remove the extra arcs.",
    explanation:
      "Tracing the keeper silhouette first prevents accidentally rubbing away your final tips.",
    tip: "Leave a whisper of the old edge if you plan to add a soft shading rim.",
  },
  {
    step: 4,
    title: "Taper both tips",
    action: "Pinch the top and bottom horns smoothly to clean points.",
    explanation:
      "A gentle inner orange or periwinkle rim stroke separates the bright side from the hollow curve.",
    tip: "Keep your wrist relaxed so both points sweep out of the same circle arc.",
  },
];

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Space Drawing Ideas",
    description: "Planets, stars, rockets, and sky-observing sketches.",
    href: "/space-drawing-ideas",
    tone: "lavender",
  },
  {
    title: "Easy Things to Draw",
    description: "Simple circle, oval, and triangle warm-ups for beginners.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
  {
    title: "Random Things to Draw",
    description: "Roll one picture at a time when you want a fresh sketch.",
    href: "/random-things-to-draw",
    tone: "yellow",
  },
];

export default function HowToDrawAMoonPage() {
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

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
        }}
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
          {/* 1. Breadcrumbs, H1 & side-by-side finished moon shapes */}
          <section
            aria-labelledby="moon-guide-heading"
            className="border-b border-border bg-lavender/35 py-6 sm:py-10"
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
                        { label: "How to Draw a Moon" },
                      ]
                    : [
                        { label: "Home", href: "/" },
                        { label: "How to Draw a Moon" },
                      ]
                }
              />

              <div className="flex flex-col gap-2">
                <Badge variant="yellow" className="self-start">
                  Two-circle lesson
                </Badge>
                <h1
                  id="moon-guide-heading"
                  className="font-display font-extrabold text-ink"
                >
                  How to Draw a Moon
                </h1>
                <p className="max-w-[54ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Use two overlapping circles for a crisp crescent, then add
                  varied crater ovals for a full moon.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-ink/10 bg-surface p-5 text-center shadow-card">
                  <CrescentMoonStepDiagram step="final" />
                  <figcaption className="flex flex-col gap-0.5">
                    <span className="font-display text-lg font-extrabold text-ink">
                      Crescent Moon
                    </span>
                    <span className="text-xs font-semibold text-ink-secondary">
                      Registered step reference (final WebP artwork pending)
                    </span>
                  </figcaption>
                </figure>

                <figure className="flex flex-col items-center gap-3 rounded-card-lg border border-ink/10 bg-surface p-5 text-center shadow-card">
                  <FullMoonDiagram />
                  <figcaption className="flex flex-col gap-0.5">
                    <span className="font-display text-lg font-extrabold text-ink">
                      Cratered Full Moon
                    </span>
                    <span className="text-xs font-semibold text-ink-secondary">
                      Registered step reference (final WebP artwork pending)
                    </span>
                  </figcaption>
                </figure>
              </div>
            </Container>
          </section>

          {/* 2. Four registered crescent construction steps */}
          <section
            id="crescent-steps"
            aria-labelledby="crescent-steps-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="crescent-steps-heading"
                title="Crescent Moon in Four Steps"
                description="Every diagram below reuses the exact same two circle coordinates so proportions never drift."
              />

              <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {CRESCENT_STEPS.map((item) => (
                  <li
                    key={item.step}
                    className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <div className="rounded-card border border-ink/8 bg-paper/70 p-2">
                      <CrescentMoonStepDiagram
                        step={item.step}
                        className="max-w-[210px]"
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

          {/* 3. Full moon crater sizing & reflection challenge */}
          <section
            id="full-moon-and-reflection"
            aria-labelledby="full-moon-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="full-moon-heading"
                title="Full Moon Craters & Reflection Challenge"
                description="Break up a round full moon with uneven crater sizes, then try a calm night reflection underneath."
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
                  <FullMoonDiagram className="max-w-[260px]" />
                  <figcaption className="flex flex-col gap-1">
                    <span className="font-display text-base font-extrabold text-ink">
                      Vary Crater Sizes (1 Big · 2 Medium · 2 Tiny)
                    </span>
                    <span className="text-sm leading-5 text-ink-secondary">
                      Cluster craters slightly off-center and shade just the
                      upper-left inner rim of each oval so they look sunken
                      instead of stamped on top.
                    </span>
                  </figcaption>
                </figure>

                <figure className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
                  <MoonReflectionDiagram />
                  <figcaption className="flex flex-col gap-1">
                    <span className="font-display text-base font-extrabold text-ink">
                      Challenge: Calm Water Reflection
                    </span>
                    <span className="text-sm leading-5 text-ink-secondary">
                      Draw a flat horizon line beneath your moon, then stack
                      short horizontal shimmer dashes that grow narrower as they
                      drop toward the bottom edge.
                    </span>
                  </figcaption>
                </figure>
              </div>
            </Container>
          </section>

          {/* 4. Fix blunt points + Q&A */}
          <section
            id="fixing-blunt-tips"
            aria-labelledby="fixing-blunt-tips-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="fixing-blunt-tips-heading"
                title="How to Fix Blunt Moon Points"
                description="Compare a stubby freehand curve against two offset circles meeting cleanly."
              />
              <BluntVsTaperedTips />

              <div className="mx-auto w-full max-w-[760px] overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                <details className="group" open>
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base leading-6 font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden [@media(hover:hover)]:hover:bg-paper/60">
                    <span>
                      Why do my crescent moon tips look stubby or uneven?
                    </span>
                    <ChevronDown
                      className="size-5 shrink-0 text-teal transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary sm:text-base">
                    Drawing the inside arc too sharply rounds both ends like
                    mittens. Use a real overlapping circle so the inner arc
                    glances cleanly into the outer rim, then lightly sharpen the
                    final millimeter of each point.
                  </p>
                </details>
              </div>
            </Container>
          </section>

          {/* 5. Back to Space & related collections */}
          <section
            aria-labelledby="moon-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="moon-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              {showSpaceHub && (
                <p className="text-sm font-medium text-ink-secondary">
                  Ready to sketch planets, rockets, and stars next?{" "}
                  <Link
                    href="/space-drawing-ideas"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Back to Space Drawing Ideas</span>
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
