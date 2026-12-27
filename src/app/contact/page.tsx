import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui/container";
import { getEnabledCategories } from "@/lib/categories";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
} from "@/lib/drawings";
import { isRouteIdLinkEnabled } from "@/lib/route-registry";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata("contact", ACTIVE_MODE);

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

  const showPrivacyLink = isRouteIdLinkEnabled("privacy", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd data={buildRouteSchemaGraph("contact")} />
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
              items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
            />

            <h1 className="font-display font-extrabold text-ink">
              Contact Things to Draw Today
            </h1>

            <article className="flex flex-col gap-8 rounded-card-lg border border-border bg-surface p-6 text-base leading-7 text-ink-secondary shadow-subtle sm:p-8">
              <p>
                Have a subject you&rsquo;d love to sketch? Did a step leave you
                wondering where the next line goes? Write to{" "}
                <a
                  href="mailto:contact@thingstodrawtoday.com"
                  className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                >
                  contact@thingstodrawtoday.com
                </a>
                .
              </p>

              <section aria-labelledby="contact-include" className="flex flex-col gap-3">
                <h2
                  id="contact-include"
                  className="font-display text-xl font-extrabold text-ink sm:text-2xl"
                >
                  What to include
                </h2>
                <ul className="flex list-disc flex-col gap-2.5 pl-5">
                  <li>
                    <strong className="font-bold text-ink">
                      Drawing request.
                    </strong>{" "}
                    Tell us the subject and what you&rsquo;d like to practice.
                    &ldquo;An owl with its wings open, using simple
                    shapes&rdquo; is a great starting point.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">Correction.</strong>{" "}
                    Include the page link, drawing title and step number.
                    Describe what you expected to see.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Website problem.
                    </strong>{" "}
                    Tell us what you clicked, what happened and which browser or
                    device you used.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Permission or credit.
                    </strong>{" "}
                    Link to the relevant illustration and describe how
                    you&rsquo;d like to use it, or tell us about the credit you
                    believe is missing.
                  </li>
                  <li>
                    <strong className="font-bold text-ink">
                      Privacy question.
                    </strong>{" "}
                    Describe your request without including sensitive
                    information. We&rsquo;ll ask if we need anything else to
                    locate the relevant record.
                  </li>
                </ul>
              </section>

              <div className="flex flex-col gap-4">
                <p>
                  Please leave out passwords, payment information, identity
                  documents and personal details about children. If you&rsquo;re
                  writing about a class activity, a description of the exercise
                  is enough.
                </p>
                <p>
                  We use your message and reply address to handle your request.
                  See our{" "}
                  {showPrivacyLink ? (
                    <Link
                      href="/privacy"
                      className="font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                    >
                      Privacy Policy
                    </Link>
                  ) : (
                    "Privacy Policy"
                  )}{" "}
                  for details.
                </p>
              </div>

              <div className="border-t border-border pt-5">
                <a
                  href="mailto:contact@thingstodrawtoday.com"
                  className="inline-flex min-h-11 items-center gap-2 rounded-button bg-teal px-5 text-sm font-bold text-on-teal shadow-[var(--shadow-button-primary)] transition-colors [@media(hover:hover)]:hover:bg-teal-hover"
                >
                  <Mail className="size-4" aria-hidden="true" />
                  <span>Email Things to Draw Today</span>
                </a>
              </div>
            </article>
          </Container>
        </main>
      </AppShell>
      <SiteFooter />
    </div>
  );
}
