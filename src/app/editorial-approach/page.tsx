import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui/container";
import { getEnabledCategories } from "@/lib/categories";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import {
  buildRouteMetadata,
  getCanonicalUrl,
  getRouteDefinition,
  isRouteIdLinkEnabled,
  SITE_ORIGIN,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
} from "@/lib/drawings";

const ACTIVE_MODE = resolveContentMode();
const PAGE_URL = getCanonicalUrl(getRouteDefinition("editorial-approach"));
const PAGE_TITLE = "Editorial Approach – Things to Draw Today";
const PAGE_DESCRIPTION =
  "How drawing subjects are selected, where AI assistance is used, what gets hand-checked, and how corrections are made.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("editorial-approach", ACTIVE_MODE),
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    {
      "@type": "ListItem",
      position: 2,
      name: "Editorial Approach",
      item: PAGE_URL,
    },
  ],
};

const SECTIONS = [
  {
    title: "How drawing subjects are selected",
    body: "Subjects cover recognizable animals, everyday objects, food, nature details, space shapes, and friendly fantasy ideas that can be constructed from simple basic forms.",
  },
  {
    title: "Shared sketchbook style and AI assistance",
    body: "Artwork follows one visual standard: dark indigo outlines, soft colored-pencil grain, minimal hatching, plain white backgrounds, and centered silhouettes without text or watermarks. Every catalog record explicitly labels its asset source method (hand-drawn, digital-original, or ai-assisted) along with its style version (such as sketchbook-v1). Instructional SVG diagrams on guide pages are authored directly in code from consistent geometric coordinates.",
  },
  {
    title: "What is hand-checked before publication",
    body: "Each drawing record tracks four separate review flags: illustration approval, instruction approval, difficulty verification, and time verification. Records cannot move to published status until all four checks pass, descriptive alt text is confirmed, and image dimensions and whitespace are verified visually. Unverified drawing times are withheld from public reference views.",
  },
  {
    title: "How errors are corrected",
    body: "When an illustration, alt description, difficulty label, or instruction step is inaccurate or unclear, the record is returned to draft status and fixed inside the central JSON catalog. Because homepage shelves, search, galleries, and the random generator read from that same catalog, correcting a record updates every view together.",
  },
] as const;

export default function EditorialApproachPage() {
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

  const showContactLink = isRouteIdLinkEnabled("contact", mode);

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
        <main id="main-content" className="flex-1 py-8 sm:py-12">
          <Container size="narrow" className="flex flex-col gap-6">
            <PageBreadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Editorial Approach" },
              ]}
            />

            <div className="flex flex-col gap-2">
              <h1 className="font-display font-extrabold text-ink">
                Editorial Approach
              </h1>
              <p className="text-base leading-6 text-ink-secondary">
                How drawing ideas, illustrations, and starting tips are prepared
                and checked before publication.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {SECTIONS.map((section) => (
                <section
                  key={section.title}
                  className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5 shadow-subtle sm:p-6"
                >
                  <h2 className="font-display text-xl font-extrabold text-ink">
                    {section.title}
                  </h2>
                  <p className="text-sm leading-6 text-ink-secondary sm:text-base">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>

            {showContactLink && (
              <p className="text-sm text-ink-secondary">
                Spotted an error or unclear tip? Each drawing reference dialog
                links directly to{" "}
                <Link
                  href="/contact"
                  className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                >
                  the Contact page
                </Link>{" "}
                with its drawing ID attached.
              </p>
            )}
          </Container>
        </main>
      </AppShell>
      <SiteFooter />
    </div>
  );
}
