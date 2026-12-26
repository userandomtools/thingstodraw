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
const PAGE_URL = getCanonicalUrl(getRouteDefinition("privacy"));
const PAGE_TITLE = "Privacy Policy – Things to Draw Today";
const PAGE_DESCRIPTION =
  "Plain-language overview of local browser storage, analytics configuration, and data handling on ThingsToDrawToday.com.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("privacy", ACTIVE_MODE),
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    { "@type": "ListItem", position: 2, name: "Privacy", item: PAGE_URL },
  ],
};

export default function PrivacyPage() {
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
              items={[{ label: "Home", href: "/" }, { label: "Privacy" }]}
            />

            <div className="flex flex-col gap-2">
              <Badge variant="yellow" size="sm" className="w-fit">
                Draft · Legal Review Required
              </Badge>
              <h1 className="font-display font-extrabold text-ink">
                Privacy Policy
              </h1>
            </div>

            <div className="flex flex-col gap-5 rounded-card-lg border border-border bg-surface p-6 text-sm leading-6 text-ink-secondary shadow-subtle sm:p-8 sm:text-base sm:leading-7">
              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  No accounts required
                </h2>
                <p>
                  ThingsToDrawToday.com does not ask you to register, sign in,
                  or share personal profile details to browse ideas or use the
                  drawing generator.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Local browser storage (Saved Drawings)
                </h2>
                <p>
                  When you tap the heart icon on a drawing, your browser saves
                  only the list of drawing IDs under the localStorage key{" "}
                  <code className="rounded bg-paper-muted px-1.5 py-0.5 text-sm text-ink">
                    ttd:saved-drawings:v1
                  </code>
                  . That list stays on your current device and is not synced to
                  a server. You can remove items or clear the entire list at any
                  time from the Saved Drawings panel.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Search and analytics
                </h2>
                <p>
                  Search runs locally inside your browser against the bundled
                  drawing list. Third-party analytics are disabled by default
                  and are only activated after explicit site configuration and
                  applicable consent settings. Any future analytics abstraction
                  excludes raw search query text.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Hosting logs and pre-launch notice
                </h2>
                <p>
                  Once hosted publicly, standard web hosting servers may collect
                  basic technical logs (such as IP address and request paths)
                  for security and uptime. Owner entity name, jurisdiction,
                  privacy contact email, and any final analytics disclosures
                  must be reviewed and filled in before publication.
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
