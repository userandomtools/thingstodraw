import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/seo/json-ld";
import {
  BirthdayCardShowcase,
  CandleBorderMistake,
  FriendCardVariation,
} from "@/components/guides/birthday-card-diagrams";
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
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import { getVisibleDrawings, toCatalogIndexEntries } from "@/lib/drawings";
import { isHrefEnabled } from "@/lib/route-registry";
import { buildRouteSchemaGraph } from "@/lib/schema";
import { buildPageMetadata } from "@/lib/seo";

const ACTIVE_MODE = resolveContentMode();
export const metadata: Metadata = buildPageMetadata(
  "birthday-card-drawing-ideas",
  ACTIVE_MODE,
);

const FRONT_STEPS = [
  {
    step: 1,
    title: "Box off the message space first",
    body: "Sketch a light dashed rectangle inside the card front so you know exactly where handwriting will sit.",
  },
  {
    step: 2,
    title: "March candles around all four edges",
    body: "Add short striped candles along the top, bottom, and sides, plus four tiny corner sparkles, keeping every candle slim along the outer margin so flames never crowd the center box.",
  },
  {
    step: 3,
    title: "Color flames yellow and stop",
    body: "Fill alternating stripes in coral, mint, periwinkle, and cream, dot each flame warm yellow, and keep the center completely blank for your words.",
  },
] as const;

const INSIDE_STEPS = [
  {
    step: 1,
    title: "Leave the right page open",
    body: "Draw four light horizontal pencil guide lines across the upper two-thirds of the right side so your note stays straight and readable.",
  },
  {
    step: 2,
    title: "Tuck three tiny candles underneath",
    body: "Drop one small row of three short candles below the signature line so the inside matches the front without competing with your message.",
  },
  {
    step: 3,
    title: "Echo one candle on the left flap",
    body: "Place a single mint candle and two tiny sparkles near the lower corner of the left flap to balance the spread.",
  },
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Cute Things to Draw",
    description: "Smiling snacks, tiny animals, and gentle doodles for card corners.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
  {
    title: "Fun Things to Draw",
    description: "Playful mashups and playful card-doodle ideas for friends.",
    href: "/fun-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Easy Things to Draw",
    description: "Simple starting shapes when you want to finish a card quickly.",
    href: "/easy-things-to-draw",
    tone: "mint",
  },
  {
    title: "What to Draw in a Sketchbook",
    description: "Practice small repeating border motifs on one study spread.",
    href: "/guides/what-to-draw-in-a-sketchbook",
    tone: "yellow",
  },
  {
    title: "How to Draw a Star",
    description: "Clean five-point stars and sparkles for cards and corners.",
    href: "/guides/how-to-draw-a-star",
    tone: "lavender",
  },
  {
    title: "Valentine's Day Drawing Ideas",
    description: "Heart-stem cherries and crossed flower stems for friendly cards.",
    href: "/guides/valentines-day-drawing-ideas",
    tone: "coral",
  },
];

export default function BirthdayCardDrawingIdeasPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const showCute = isHrefEnabled("/cute-things-to-draw", mode);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <JsonLd
        data={buildRouteSchemaGraph("birthday-card-drawing-ideas", {
          breadcrumbs: [
            { name: "Home", path: "/" },
            {
              name: "Birthday Card Drawing Ideas",
              path: "/guides/birthday-card-drawing-ideas",
            },
          ],
        })}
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
          {/* 1. Folded card front & inside spread above the fold */}
          <section
            aria-labelledby="birthday-card-heading"
            className="border-b border-border bg-yellow/25 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Birthday Card Drawing Ideas" },
                ]}
              />

              <div className="flex flex-col gap-2">
                <Badge variant="yellow" className="self-start">
                  Folded card layout
                </Badge>
                <h1
                  id="birthday-card-heading"
                  className="font-display font-extrabold text-ink"
                >
                  Birthday Card Drawing Ideas
                </h1>
                <p className="max-w-[60ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Frame the front of a folded card with a border of striped
                  candles around an open center for your greeting. Inside, keep
                  the writing page roomy with one small candle echo below your
                  note.
                </p>
              </div>

              <BirthdayCardShowcase />
            </Container>
          </section>

          {/* 2. Step-by-step front & inside guide */}
          <section
            id="how-to-draw-the-card"
            aria-labelledby="how-to-draw-card-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="how-to-draw-card-heading"
                title="How to Lay Out Front and Inside"
                description="Plan the open writing space before you add a single candle so your message never feels squeezed."
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle">
                  <h3 className="font-display text-lg font-extrabold text-ink">
                    Front cover: candle border
                  </h3>
                  <ol className="flex flex-col gap-3 text-sm leading-6 text-ink-secondary">
                    {FRONT_STEPS.map((item) => (
                      <li key={item.step}>
                        <strong className="text-ink">
                          {item.step}. {item.title}:
                        </strong>{" "}
                        {item.body}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-col gap-3 rounded-card-lg border border-border bg-mint/20 p-5 shadow-subtle">
                  <h3 className="font-display text-lg font-extrabold text-ink">
                    Inside spread: quiet note space
                  </h3>
                  <ol className="flex flex-col gap-3 text-sm leading-6 text-ink-secondary">
                    {INSIDE_STEPS.map((item) => (
                      <li key={item.step}>
                        <strong className="text-ink">
                          {item.step}. {item.title}:
                        </strong>{" "}
                        {item.body}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </Container>
          </section>

          {/* 3. Common mistake */}
          <section
            id="common-mistake"
            aria-labelledby="card-mistake-heading"
            className="border-b border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="card-mistake-heading"
                title="Common Mistake: Crowding the Message"
                description="Big chunky candles look fun until there is nowhere left to write the birthday wish."
              />
              <CandleBorderMistake />
            </Container>
          </section>

          {/* 4. Small variation for a friend */}
          <section
            id="friend-variation"
            aria-labelledby="friend-variation-heading"
            className="border-b border-border bg-paper py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="friend-variation-heading"
                title="Small Variation for a Friend"
                description="Keep the exact same candle border and swap only two pieces (colors and two side icons) to personalize the card in minutes."
              />
              <FriendCardVariation />
            </Container>
          </section>

          {/* 5. Keep Exploring */}
          <section
            aria-labelledby="card-related-heading"
            className="bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="card-related-heading"
                title="Keep Exploring"
              />
              <CollectionLinksRow
                links={RELATED_LINKS.filter((item) =>
                  isHrefEnabled(item.href, mode),
                )}
              />
              {showCute && (
                <p className="text-sm font-medium text-ink-secondary">
                  Looking for another small doodle to tuck inside the left flap?{" "}
                  <Link
                    href="/cute-things-to-draw"
                    className="inline-flex items-center gap-1 font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Browse Cute Things to Draw</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                  .
                </p>
              )}
            </Container>
          </section>
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}