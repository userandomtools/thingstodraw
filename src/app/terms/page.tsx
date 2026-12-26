import type { Metadata } from "next";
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
  "Draft terms covering personal sketching use, illustration rights, and pre-launch legal review requirements for ThingsToDrawToday.com.";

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

            <div className="flex flex-col gap-2">
              <Badge variant="yellow" size="sm" className="w-fit">
                Draft · Legal Review Required
              </Badge>
              <h1 className="font-display font-extrabold text-ink">
                Terms of Use
              </h1>
            </div>

            <div className="flex flex-col gap-5 rounded-card-lg border border-border bg-surface p-6 text-sm leading-6 text-ink-secondary shadow-subtle sm:p-8 sm:text-base sm:leading-7">
              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Personal sketching and practice
                </h2>
                <p>
                  You are welcome to follow any drawing idea, prompt, or
                  reference illustration on this site for personal practice,
                  sketchbooks, or classroom exercises.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Website assets and redistribution
                </h2>
                <p>
                  Please do not scrape, bulk-download, or redistribute the
                  website&apos;s illustrations, text, or layout as a competing
                  gallery or commercial asset pack without written permission
                  from the site owner.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Owner information required before launch
                </h2>
                <p>
                  This draft is not legal advice. Legal operator name,
                  applicable jurisdiction, effective date, and contact details
                  should be reviewed and finalized by the site owner prior to
                  public launch.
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
