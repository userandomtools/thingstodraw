import type { Metadata } from "next";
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
  SITE_ORIGIN,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
} from "@/lib/drawings";

const ACTIVE_MODE = resolveContentMode();
const PAGE_URL = getCanonicalUrl(getRouteDefinition("terms"));
const PAGE_TITLE = "Terms of Use – Things to Draw Today";
const PAGE_DESCRIPTION =
  "Plain-language terms covering personal sketching practice, classroom use, and redistribution limits on ThingsToDrawToday.com.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("terms", ACTIVE_MODE),
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    { "@type": "ListItem", position: 2, name: "Terms of Use", item: PAGE_URL },
  ],
};

export default function TermsPage() {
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
              items={[{ label: "Home", href: "/" }, { label: "Terms of Use" }]}
            />

            <h1 className="font-display font-extrabold text-ink">
              Terms of Use
            </h1>

            <div className="flex flex-col gap-5 rounded-card-lg border border-border bg-surface p-6 text-sm leading-6 text-ink-secondary shadow-subtle sm:p-8 sm:text-base sm:leading-7">
              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Personal sketching and classroom practice
                </h2>
                <p>
                  You are welcome to follow any drawing prompt, shape guide, or
                  reference illustration on ThingsToDrawToday.com for personal
                  sketchbooks, practice, and classroom exercises.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Website assets and redistribution
                </h2>
                <p>
                  Do not scrape, bulk-download, or redistribute the
                  site&apos;s illustrations, text, or layout as a competing
                  gallery or commercial asset pack without written permission.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Availability and accuracy
                </h2>
                <p>
                  Drawing guides and prompts are provided for creative practice
                  and may be updated or removed when illustrations or steps are
                  revised.
                </p>
              </section>
            </div>
          </Container>
        </main>
      </AppShell>
      <SiteFooter />
    </div>
  );
}
