import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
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
  "How drawing subjects are selected, how illustrations and AI-assisted assets are reviewed, and how instructions and corrections are handled.";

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
    { "@type": "ListItem", position: 2, name: "Editorial Approach", item: PAGE_URL },
  ],
};

const SECTIONS = [
  {
    title: "How drawing subjects are selected",
    body: "Subjects focus on recognizable, approachable objects, animals, food, nature details, space scenes, and friendly fantasy ideas that can be constructed from simple basic shapes.",
  },
  {
    title: "How illustrations are produced",
    body: "Illustrations follow one shared sketchbook style guide: thick dark indigo outlines, soft colored-pencil texture, minimal interior hatching, plain white backgrounds, and clear centered silhouettes without text or watermarks.",
  },
  {
    title: "Reviewing AI-assisted artwork",
    body: "Where artwork is produced with AI assistance, each record is tagged with its asset source method and style version in the content database. Images stay in draft status until checked visually for proportion, consistency, cropping, edge cleanliness, and descriptive alt text.",
  },
  {
    title: "How instructions, difficulty, and time are checked",
    body: "Every drawing tracks four separate review flags: illustration approval, instruction approval, difficulty verification, and time verification. Records cannot move to published status until all four checks pass. Estimated drawing times are hidden from public reference views until verified.",
  },
  {
    title: "Corrections and updates",
    body: "If an illustration, alt description, or instruction step is unclear or inaccurate, it is returned to draft review and corrected in the central JSON catalog so every card, gallery, and generator view updates together.",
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
              <Badge variant="yellow" size="sm" className="w-fit">
                Draft · Pending Final Review
              </Badge>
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
                Spotted an error or unclear tip? Check{" "}
                <Link
                  href="/contact"
                  className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                >
                  the Contact page
                </Link>{" "}
                for submission availability.
              </p>
            )}
          </Container>
        </main>
      </AppShell>
      <SiteFooter />
    </div>
  );
}
