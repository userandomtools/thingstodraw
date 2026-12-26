import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
const PAGE_URL = getCanonicalUrl(getRouteDefinition("contact"));
const PAGE_TITLE = "Contact – Things to Draw Today";
const PAGE_DESCRIPTION =
  "Contact information and message submission status for ThingsToDrawToday.com.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("contact", ACTIVE_MODE),
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    { "@type": "ListItem", position: 2, name: "Contact", item: PAGE_URL },
  ],
};

export default function ContactPage() {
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
              items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
            />

            <div className="flex flex-col gap-2">
              <Badge variant="yellow" size="sm" className="w-fit">
                Setup Required Before Launch
              </Badge>
              <h1 className="font-display font-extrabold text-ink">Contact</h1>
              <p className="text-base leading-6 text-ink-secondary">
                Direct messaging is disabled until the site owner configures a
                verified email destination or form endpoint.
              </p>
            </div>

            <div className="rounded-card-lg border border-border bg-yellow/30 p-4 text-sm leading-6 text-ink">
              <p className="font-bold">Required before publishing:</p>
              <p>
                Add a real owner contact email address, configure a server-side
                form handler (with spam protection), and verify delivery before
                enabling this form.
              </p>
            </div>

            <form
              aria-describedby="contact-disabled-note"
              className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-5 shadow-subtle sm:p-6"
            >
              <p id="contact-disabled-note" className="text-xs font-semibold text-ink-secondary">
                Preview layout only. Form submission is currently turned off.
              </p>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-name" className="text-sm font-bold text-ink">
                  Your name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  disabled
                  placeholder="Name"
                  className="min-h-11 rounded-button border border-border bg-disabled-bg px-3.5 text-base text-disabled-ink cursor-not-allowed"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-email" className="text-sm font-bold text-ink">
                  Email address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  disabled
                  placeholder="you@example.com"
                  className="min-h-11 rounded-button border border-border bg-disabled-bg px-3.5 text-base text-disabled-ink cursor-not-allowed"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-message" className="text-sm font-bold text-ink">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  disabled
                  placeholder="Share feedback or suggest a drawing idea."
                  className="rounded-button border border-border bg-disabled-bg px-3.5 py-2.5 text-base text-disabled-ink cursor-not-allowed"
                />
              </div>

              <div>
                <Button variant="primary" size="md" disabled>
                  Send Message (Not Configured)
                </Button>
              </div>
            </form>
          </Container>
        </main>
      </AppShell>
      <SiteFooter />
    </div>
  );
}
