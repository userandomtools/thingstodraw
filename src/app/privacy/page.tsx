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
const PAGE_URL = getCanonicalUrl(getRouteDefinition("privacy"));
const PAGE_TITLE = "Privacy Policy – Things to Draw Today";
const PAGE_DESCRIPTION =
  "Plain-language overview of device-local saved drawings, delete controls, local search, and analytics behavior on ThingsToDrawToday.com.";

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
              items={[{ label: "Home", href: "/" }, { label: "Privacy" }]}
            />

            <h1 className="font-display font-extrabold text-ink">
              Privacy Policy
            </h1>

            <div className="flex flex-col gap-5 rounded-card-lg border border-border bg-surface p-6 text-sm leading-6 text-ink-secondary shadow-subtle sm:p-8 sm:text-base sm:leading-7">
              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  No accounts required
                </h2>
                <p>
                  ThingsToDrawToday.com does not require registration, sign-in,
                  or a user profile to browse drawing ideas, search the catalog,
                  or roll a random prompt.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Saved drawings on this device
                </h2>
                <p>
                  When you tap the heart icon on a drawing, your browser stores
                  only the array of drawing IDs under the localStorage key{" "}
                  <code className="rounded bg-paper-muted px-1.5 py-0.5 text-sm text-ink">
                    ttd:saved-drawings:v1
                  </code>
                  . That list stays on your current device and is never synced
                  to a server.
                </p>
                <p>
                  You can delete individual items anytime by tapping the heart
                  icon again, remove every saved drawing at once using the{" "}
                  <strong className="font-bold text-ink">Clear saved</strong>{" "}
                  button inside the Saved Drawings dialog, or clear site data in
                  your browser settings.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Search and analytics
                </h2>
                <p>
                  Search runs locally inside your browser against the bundled
                  catalog index. Third-party analytics are disabled by default
                  and only activate if explicitly enabled with user consent and
                  a registered transport adapter. The event abstraction never
                  includes raw search query text, names, or email addresses.
                </p>
              </section>

              <section className="flex flex-col gap-1.5">
                <h2 className="font-display text-lg font-extrabold text-ink">
                  Hosting request logs
                </h2>
                <p>
                  When served by a web host, standard HTTP server logs (such as
                  requested paths and IP addresses) may be recorded by the
                  hosting provider for uptime and security.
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
