import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PromptSceneComposer } from "@/components/generator/prompt-scene-composer";
import {
  CollectionLinksRow,
  type RelatedCollectionLink,
} from "@/components/home/collection-links-row";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import promptVocabRaw from "@/data/prompt-vocabulary.json";
import { getEnabledCategories } from "@/lib/categories";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";
import {
  buildRouteMetadata,
  getCanonicalUrl,
  getRouteDefinition,
  isHrefEnabled,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";
import {
  promptVocabularySchema,
  type StaticPromptGroup,
} from "@/schemas/prompt-composer.schema";

const ACTIVE_MODE = resolveContentMode();
const PAGE_ROUTE = getRouteDefinition("drawing-prompt-generator");
const PAGE_URL = getCanonicalUrl(PAGE_ROUTE);
const PAGE_TITLE = "Drawing Prompt Generator – Make a Scene to Sketch";
const PAGE_DESCRIPTION =
  "Combine a subject, a setting and a creative constraint. Lock a favorite part and change the rest.";

const VOCABULARY = promptVocabularySchema.parse(promptVocabRaw);

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("drawing-prompt-generator", ACTIVE_MODE),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/images/branding/og-image.png",
        width: 1200,
        height: 630,
        alt: "Drawing Prompt Generator scene composer on Things to Draw Today",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/images/branding/og-image.png"],
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
    {
      "@type": "ListItem",
      position: 2,
      name: "Drawing Prompt Generator",
      item: PAGE_URL,
    },
  ],
};

const GROUP_META: Record<
  StaticPromptGroup,
  { heading: string; description: string; tint: string }
> = {
  story: {
    heading: "Story Prompts",
    description: "Pair two objects or characters in a tiny narrative moment.",
    tint: "bg-lavender/55",
  },
  observation: {
    heading: "Observation Prompts",
    description: "Sketch from something real on your desk, bed, or windowsill.",
    tint: "bg-mint/45",
  },
  shape: {
    heading: "Shape Prompts",
    description: "Warm up with simple geometric building blocks before adding detail.",
    tint: "bg-yellow/35",
  },
};

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Random Things to Draw",
    description: "Roll one illustrated picture at a time with starting shapes.",
    href: "/random-things-to-draw",
    tone: "mint",
  },
  {
    title: "Fun Things to Draw",
    description: "Two-player sketch swaps, mashups, and one-line games.",
    href: "/fun-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Things to Draw When Bored",
    description: "Quick solo tasks with a clear first mark and finish point.",
    href: "/things-to-draw-when-bored",
    tone: "lavender",
  },
];

export default function DrawingPromptGeneratorPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const drawingCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const groups: StaticPromptGroup[] = ["story", "observation", "shape"];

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
        <main id="main-content" className="flex flex-1 flex-col">
          {/* 1. Breadcrumbs, H1 & Interactive Scene Composer */}
          <section
            aria-labelledby="prompt-generator-heading"
            className="border-b border-border bg-lavender/35 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-6">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Drawing Prompt Generator" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <h1
                  id="prompt-generator-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Drawing Prompt Generator
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Combine a subject, a setting, and a creative constraint. Lock
                  the part you like and roll the rest.
                </p>
              </div>

              <PromptSceneComposer
                vocabulary={VOCABULARY}
                referenceDrawings={drawingCards}
                rollHref="/random-things-to-draw"
              />
            </Container>
          </section>

          {/* 2. Six hand-edited static prompts grouped by intent */}
          <section
            id="starter-prompts"
            aria-labelledby="starter-prompts-heading"
            className="border-b border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="starter-prompts-heading"
                title="Six Hand-Edited Starter Prompts"
                description="Prefer starting straight from a written idea? Pick a story, observation, or shape warm-up below."
              />

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {groups.map((group) => {
                  const meta = GROUP_META[group];
                  const items = VOCABULARY.staticPrompts.filter(
                    (p) => p.group === group,
                  );
                  return (
                    <div
                      key={group}
                      className={`flex flex-col gap-3 rounded-card-lg border border-border p-5 shadow-subtle ${meta.tint}`}
                    >
                      <div className="flex flex-col gap-1">
                        <h3 className="font-display text-lg font-extrabold text-ink">
                          {meta.heading}
                        </h3>
                        <p className="text-xs leading-5 font-medium text-ink-secondary">
                          {meta.description}
                        </p>
                      </div>

                      <ul role="list" className="flex flex-col gap-3">
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className="flex flex-col gap-1.5 rounded-card border border-ink/10 bg-surface p-4"
                          >
                            <p className="font-display text-sm font-extrabold text-ink">
                              {item.title}
                            </p>
                            <p className="text-sm leading-5 font-semibold text-ink">
                              {item.prompt}
                            </p>
                            <p className="text-xs leading-4 text-ink-secondary">
                              First step: {item.startingHint}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </Container>
          </section>

          {/* 3. How this differs from Roll a Drawing */}
          <section
            aria-labelledby="scene-vs-roll-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container size="narrow" className="flex flex-col gap-4">
              <SectionHeading
                level={2}
                id="scene-vs-roll-heading"
                title="Scene Composer vs. Roll a Drawing"
              />
              <div className="flex flex-col gap-3 text-base leading-7 text-ink-secondary">
                <p>
                  This generator builds a written mini-scene by mixing a
                  subject, an action, a place, and a drawing constraint. When a
                  subject matches a card in the library, the thumbnail is marked
                  as a subject reference only so you can invent the setting and
                  twist yourself.
                </p>
                <p>
                  Every combination checks shared compatibility tags and
                  exclusions, so underwater creatures stay out of indoor
                  windowsills and paper gliders stay out of coral reefs. If you
                  just want one clear picture with step-by-step shapes, use{" "}
                  <Link
                    href="/random-things-to-draw"
                    className="inline-flex items-center gap-1 font-bold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Roll a Drawing</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  .
                </p>
              </div>
            </Container>
          </section>

          {/* 4. Related tools & collections */}
          <section
            aria-labelledby="prompt-related-heading"
            className="py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="prompt-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
