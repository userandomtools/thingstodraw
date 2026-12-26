import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  PencilTechniqueSwatch,
  StagedCupShadowStudy,
  ValueScaleStrip,
} from "@/components/guides/pencil-study-diagrams";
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
const PAGE_ROUTE = getRouteDefinition("pencil-drawing-ideas");
const PAGE_URL = getCanonicalUrl(PAGE_ROUTE);
const PAGE_TITLE = "Pencil Drawing Ideas – Practice Shading and Texture";
const PAGE_DESCRIPTION =
  "Try a value scale, shade a cup and practice the texture of a leaf or a feather.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("pencil-drawing-ideas", ACTIVE_MODE),
  openGraph: {
    type: "website",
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

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    {
      "@type": "ListItem",
      position: 2,
      name: "Pencil Drawing Ideas",
      item: PAGE_URL,
    },
  ],
};

const PRACTICE_GROUPS = [
  {
    id: "contour",
    kind: "contour",
    heading: "Contour",
    summary:
      "Draw slow continuous silhouettes with heavier pressure on curves turning away from light.",
    prompt: "Try tracing a mug, pear, or folded envelope without picking up your pencil.",
  },
  {
    id: "light-direction",
    kind: "light-direction",
    heading: "Light Direction",
    summary:
      "Place one small arrow in the corner first so every bright edge and shadow agrees.",
    prompt: "Shade one ball from upper-left light, then flip the arrow to the upper right.",
  },
  {
    id: "hatching",
    kind: "hatching",
    heading: "Hatching",
    summary:
      "Build darker tones cleanly using repeated parallel lines instead of heavy scrubbing.",
    prompt: "Fill one square with diagonal strokes and add a second crossed pass in the corner.",
  },
  {
    id: "texture",
    kind: "texture",
    heading: "Texture",
    summary:
      "Match stroke direction to the surface: staggered veins for a leaf, angled wispy barbs for a feather.",
    prompt: "Draw two small swatches side by side using light HB pressure only.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Objects to Draw",
    description: "Cup angles, silhouettes, and everyday household forms to shade.",
    href: "/objects-to-draw",
    tone: "yellow",
  },
  {
    title: "Nature Drawing Ideas",
    description: "Leaves, pine cones, bark swatches, and layered ridges.",
    href: "/nature-drawing-ideas",
    tone: "mint",
  },
  {
    title: "Easy Things to Draw",
    description: "Start with simple outlines before adding pressure shading.",
    href: "/easy-things-to-draw",
    tone: "lavender",
  },
];

export default function PencilDrawingIdeasPage() {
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

  const showObjectsHub = isHrefEnabled("/objects-to-draw", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(BREADCRUMB_JSON_LD).replace(/</g, "\\u003c"),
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
          {/* 1. Breadcrumbs, H1 & 5-step graphite value strip */}
          <section
            aria-labelledby="pencil-heading"
            className="border-b border-border bg-paper-muted/75 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Pencil Drawing Ideas" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">
                    Digital pencil studies · 0 of 12 graphite scans ready
                  </Badge>
                </div>
                <h1
                  id="pencil-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Pencil Drawing Ideas
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Build tonal control with a five-step value strip, a staged cup
                  shadow study, and monochrome leaf and feather swatches.
                </p>
              </div>

              <ValueScaleStrip />
            </Container>
          </section>

          {/* 2. Staged cup shadow study */}
          <section
            id="cup-shadow-study"
            aria-labelledby="cup-shadow-study-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="cup-shadow-study-heading"
                title="Staged Cup Shadow Study"
                description="Keep one consistent light arrow from upper left across all three stages."
              />
              <StagedCupShadowStudy />
            </Container>
          </section>

          {/* 3. Four monochrome practice groups (Contour, Light Direction, Hatching, Texture) */}
          {PRACTICE_GROUPS.map((group, idx) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-heading`}
              className={`border-b border-border py-[var(--section-space)] ${idx % 2 === 0 ? "bg-paper-muted/40" : "bg-paper"}`}
            >
              <Container className="flex flex-col gap-5">
                <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-border bg-surface p-5 shadow-subtle md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:p-6">
                  <div className="rounded-card border border-ink/10 bg-paper/55 p-3">
                    <PencilTechniqueSwatch kind={group.kind} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="font-display text-xs font-extrabold tracking-[0.05em] text-ink-secondary uppercase">
                      Digital graphite study
                    </span>
                    <h2
                      id={`${group.id}-heading`}
                      className="font-display text-2xl font-extrabold text-ink"
                    >
                      {group.heading}
                    </h2>
                    <p className="max-w-[56ch] text-base leading-6 text-ink-secondary">
                      {group.summary}
                    </p>
                    <p className="mt-1 rounded-card-sm bg-paper-muted/80 px-3 py-2 text-sm font-semibold text-ink">
                      Practice: {group.prompt}
                    </p>
                  </div>
                </div>
              </Container>
            </section>
          ))}

          {/* 4. How to preserve a highlight */}
          <section
            id="preserve-highlights"
            aria-labelledby="preserve-highlights-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="preserve-highlights-heading"
                title="How to Preserve a Highlight"
              />
              <div className="overflow-hidden rounded-card-lg border border-border bg-surface shadow-subtle">
                <details className="group" open>
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-base leading-6 font-extrabold text-ink marker:content-none [&::-webkit-details-marker]:hidden [@media(hover:hover)]:hover:bg-paper/60">
                    <span>
                      Why do bright spots disappear once I start shading?
                    </span>
                    <ChevronDown
                      className="size-5 shrink-0 text-teal transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-6 text-ink-secondary sm:text-base">
                    Paper white is always brighter than an erased patch. Draw a
                    whisper-light boundary around the highlight strip before
                    shading anything else, work outward into light gray, and
                    keep heavy dark strokes strictly inside the core and cast
                    shadows. If a highlight accidentally grays over, dab gently
                    with a clean kneaded eraser rather than rubbing sideways.
                  </p>
                </details>
              </div>
            </Container>
          </section>

          {/* 5. Related subjects & honest gap notice */}
          <section
            aria-labelledby="pencil-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="pencil-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              {showObjectsHub && (
                <p className="text-sm font-medium text-ink-secondary">
                  Ready to pick a simple object silhouette to shade?{" "}
                  <Link
                    href="/objects-to-draw"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Browse Objects to Draw</span>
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
