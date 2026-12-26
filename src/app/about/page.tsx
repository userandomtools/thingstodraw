import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
const PAGE_URL = getCanonicalUrl(getRouteDefinition("about"));
const PAGE_TITLE = "About Things to Draw Today";
const PAGE_DESCRIPTION =
  "Learn the purpose of ThingsToDrawToday.com and how its illustrated sketchbook prompts are organized for beginners and casual sketchers.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("about", ACTIVE_MODE),
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    { "@type": "ListItem", position: 2, name: "About", item: PAGE_URL },
  ],
};

export default function AboutPage() {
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

  const showEditorialLink = isRouteIdLinkEnabled("editorial-approach", mode);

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
              items={[{ label: "Home", href: "/" }, { label: "About" }]}
            />

            <h1 className="font-display font-extrabold text-ink">
              About Things to Draw Today
            </h1>

            <div className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-6 text-base leading-7 text-ink-secondary shadow-subtle sm:p-8">
              <p>
                ThingsToDrawToday.com is an image-first drawing inspiration site
                built for beginners, students, hobby sketchers, and anyone
                looking at a blank page.
              </p>
              <p>
                Each drawing record pairs an illustration with starting shapes,
                a short first step, and simple variations so you can begin
                sketching without wading through long text lists.
              </p>
              <p>
                Every gallery card, search result, and random prompt reads from
                one central structured catalog. You can roll a random idea
                without creating an account and save favorites directly on your
                own device.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm font-extrabold text-teal">
              {showEditorialLink && (
                <Link
                  href="/editorial-approach"
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                >
                  <span>Read our editorial approach</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
              <Link
                href="/random-things-to-draw"
                className="inline-flex items-center gap-1.5 underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
              >
                <span>Open the drawing generator</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </main>
      </AppShell>
      <SiteFooter />
    </div>
  );
}
