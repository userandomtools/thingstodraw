import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { getEnabledCategories } from "@/lib/categories";
import {
  getHomepageSeedDrawings,
  toPublicDrawingDetail,
} from "@/lib/drawings";

const PAGE_URL = "https://thingstodrawtoday.com/about";
const PAGE_TITLE = "About Things to Draw Today";
const PAGE_DESCRIPTION =
  "Learn the purpose of ThingsToDrawToday.com and how our illustrated sketchbook prompts are organized for beginners and casual sketchers.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  robots: { index: false, follow: true },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://thingstodrawtoday.com" },
    { "@type": "ListItem", position: 2, name: "About", item: PAGE_URL },
  ],
};

export default function AboutPage() {
  const categories = getEnabledCategories();
  const drawingDetails = getHomepageSeedDrawings().map(toPublicDrawingDetail);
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
        drawings={drawingDetails}
        categories={categories}
        categoryNames={categoryNames}
      >
        <main id="main-content" className="flex-1 py-8 sm:py-12">
          <Container size="narrow" className="flex flex-col gap-6">
            <PageBreadcrumbs
              items={[{ label: "Home", href: "/" }, { label: "About" }]}
            />

            <div className="flex flex-col gap-2">
              <Badge variant="yellow" size="sm" className="w-fit">
                Draft · Pending Owner Details
              </Badge>
              <h1 className="font-display font-extrabold text-ink">
                About Things to Draw Today
              </h1>
            </div>

            <div className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-6 text-base leading-7 text-ink-secondary shadow-subtle sm:p-8">
              <p>
                ThingsToDrawToday.com is an image-first drawing inspiration site
                designed for beginners, students, hobby sketchers, and anyone
                staring at a blank page.
              </p>
              <p>
                Instead of long lists of text prompts, every idea pairs a
                friendly illustration with clear starting shapes, a short tip,
                and simple variations you can try right away.
              </p>
              <p>
                You can roll a random prompt without setting up an account, save
                favorite ideas directly on your own device, or browse themed
                collections built around everyday subjects.
              </p>
              <div className="border-t border-border pt-4">
                <p className="text-sm text-ink-secondary">
                  Owner biography, founding details, and direct contact
                  information are pending final review before publication.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm font-extrabold text-teal">
              <Link
                href="/editorial-approach"
                className="inline-flex items-center gap-1.5 underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
              >
                <span>Read our editorial approach</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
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
