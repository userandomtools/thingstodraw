import type { Metadata } from "next";
import { InteractiveDrawingGrid } from "@/components/drawings/interactive-drawing-grid";
import { CoolTechniqueComparisons } from "@/components/guides/cool-technique-comparisons";
import {
  CollectionLinksRow,
  type RelatedCollectionLink,
} from "@/components/home/collection-links-row";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getEnabledCategories } from "@/lib/categories";
import {
  getHomepageSeedDrawings,
  toPublicDrawingCard,
  toPublicDrawingDetail,
} from "@/lib/drawings";

const PAGE_URL = "https://thingstodrawtoday.com/cool-things-to-draw";
const PAGE_TITLE = "Cool Things to Draw – Space, Motion, and 3D Sketch Ideas";
const PAGE_DESCRIPTION =
  "Explore cool drawing ideas focused on wrap-around depth, shading, motion trails, and imaginative creatures with side-by-side visual tricks.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  robots: { index: false, follow: true },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: "Things to Draw Today",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/images/branding/og-image.png", width: 1200, height: 630 }],
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://thingstodrawtoday.com/" },
    { "@type": "ListItem", position: 2, name: "Cool Things to Draw", item: PAGE_URL },
  ],
};

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Fun Things to Draw",
    description: "Unusual mashups, games, and objects with personality.",
    href: "/fun-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Things to Draw When Bored",
    description: "Fast pace-based prompts when you need to start right away.",
    href: "/things-to-draw-when-bored",
    tone: "mint",
  },
  {
    title: "Easy Things to Draw",
    description: "Master basic circles, ovals, and triangles first.",
    href: "/easy-things-to-draw",
    tone: "coral",
  },
];

export default function CoolThingsToDrawPage() {
  const categories = getEnabledCategories();
  const rawDrawings = getHomepageSeedDrawings();
  const drawingDetails = rawDrawings.map(toPublicDrawingDetail);
  const drawingCards = rawDrawings.map(toPublicDrawingCard);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const byId = new Map(drawingCards.map((c) => [c.id, c]));
  const spaceMotion = ["ringed-planet", "paper-airplane"]
    .map((id) => byId.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
  const shadedObjects = ["short-yellow-pencil", "daisy-teacup"]
    .map((id) => byId.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
  const fantasy = ["pocket-dragon"]
    .map((id) => byId.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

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
        className="sr-only fixed top-3 left-3 z-50 rounded-button bg-ink px-4 py-2.5 text-sm font-bold text-paper focus:not-sr-only"
      >
        Skip to main content
      </a>

      <AppShell
        drawings={drawingDetails}
        categories={categories}
        categoryNames={categoryNames}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          <section className="border-b border-border bg-lavender/45 py-6 sm:py-10">
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Cool Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                <Badge variant="yellow" size="sm" className="w-fit">
                  Draft Collection · Pending Expansion
                </Badge>
                <h1 className="font-display font-extrabold text-ink">
                  Cool Things to Draw
                </h1>
                <p className="max-w-[58ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Turn ordinary shapes into cool sketches with wrap-around
                  rings, diagonal motion trails, three-value shading, and simple
                  3D illusions.
                </p>
              </div>
            </Container>
          </section>

          <section className="py-[var(--section-space)]">
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                title="Simple Tricks That Make Drawings Look Cool"
                description="Each pair shows how one small visual upgrade changes a flat starter shape."
              />
              <CoolTechniqueComparisons />
            </Container>
          </section>

          <section className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]">
            <Container className="flex flex-col gap-10">
              <div className="flex flex-col gap-4">
                <SectionHeading
                  level={2}
                  title="Space and Movement"
                  description="Elliptical rings and looping flight paths create clear visual energy."
                />
                <InteractiveDrawingGrid
                  drawings={spaceMotion}
                  categoryNames={categoryNames}
                />
              </div>

              <div className="flex flex-col gap-4">
                <SectionHeading
                  level={2}
                  title="Objects With Shading and Form"
                  description="Practice faceted light, curved rims, and gentle hatching ticks."
                />
                <InteractiveDrawingGrid
                  drawings={shadedObjects}
                  categoryNames={categoryNames}
                />
              </div>

              <div className="flex flex-col gap-4">
                <SectionHeading
                  level={2}
                  title="Imaginative Creatures"
                  description="Layer folded wings, curved ridges, and tapered tails over simple ovals."
                />
                <InteractiveDrawingGrid
                  drawings={fantasy}
                  categoryNames={categoryNames}
                />
              </div>
            </Container>
          </section>

          <section className="border-t border-border py-[var(--section-space)]">
            <Container className="flex flex-col gap-5">
              <SectionHeading level={2} title="Related Collections" />
              <CollectionLinksRow links={RELATED_LINKS} />
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
