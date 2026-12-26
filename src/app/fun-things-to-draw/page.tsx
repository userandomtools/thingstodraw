import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles, User, Users } from "lucide-react";
import {
  CollectionLinksRow,
  type RelatedCollectionLink,
} from "@/components/home/collection-links-row";
import {
  FiveMinuteChallenge,
  type FiveMinuteChallengeItem,
} from "@/components/home/five-minute-challenge";
import { FunMashupSpinner } from "@/components/home/fun-mashup-spinner";
import { AppShell } from "@/components/layout/app-shell";
import { PageBreadcrumbs } from "@/components/layout/page-breadcrumbs";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getEnabledCategories } from "@/lib/categories";
import { filterVisibleChallenges, getAllChallenges } from "@/lib/challenges";
import { getVisibleCollections } from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import {
  FUN_GAMES,
  ODD_COMBO_COLUMNS,
  ONE_LINE_FUN_CHALLENGES,
} from "@/lib/fun-games";
import {
  buildRouteMetadata,
  getCanonicalUrl,
  getRouteDefinition,
  isHrefEnabled,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  toCatalogIndexEntries,
  toPublicDrawingCards,
} from "@/lib/drawings";
import type { PublicDrawingCard } from "@/types/content";

const ACTIVE_MODE = resolveContentMode();
const PAGE_URL = getCanonicalUrl(getRouteDefinition("fun-things-to-draw"));
const PAGE_TITLE = "Fun Things to Draw – Sketch Games and Funny Combinations";
const PAGE_DESCRIPTION =
  "Invent a cloud pet, trade a drawing with a friend or turn an ordinary object into a character.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESCRIPTION,
  ...buildRouteMetadata("fun-things-to-draw", ACTIVE_MODE),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [{ url: "/images/branding/og-image.png", width: 1200, height: 630 }],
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
      name: "Fun Things to Draw",
      item: PAGE_URL,
    },
  ],
};

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Fantasy Drawing Ideas",
    description: "Pocket dragons, friendly ghosts, wands, and mushroom cottages.",
    href: "/fantasy-drawing-ideas",
    tone: "lavender",
  },
  {
    title: "Drawing Prompt Generator",
    description: "Mix a subject, setting, and twist — lock a part and re-roll.",
    href: "/drawing-prompt-generator",
    tone: "mint",
  },
  {
    title: "Things to Draw When Bored",
    description: "Quick solo tasks with exact first marks and finish cues.",
    href: "/things-to-draw-when-bored",
    tone: "mint",
  },
  {
    title: "Cool Things to Draw",
    description: "Visual tricks for motion, wrap-around depth, and shading.",
    href: "/cool-things-to-draw",
    tone: "yellow",
  },
  {
    title: "Cute Things to Draw",
    description: "Soft rounded shapes, smiles, and cozy creature ideas.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
];

export default function FunThingsToDrawPage() {
  const mode = resolveContentMode();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const visibleDrawingIds = new Set(rawDrawings.map((d) => d.id));
  const visibleCollectionIds = new Set(
    getVisibleCollections(mode).map((c) => c.id),
  );
  const rawChallenges = filterVisibleChallenges(
    getAllChallenges(),
    visibleDrawingIds,
  );
  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const drawingCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const cardById = new Map<string, PublicDrawingCard>(
    drawingCards.map((c) => [c.id, c]),
  );
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

  const soloGames = FUN_GAMES.filter((g) => g.mode === "solo");
  const twoPlayerGames = FUN_GAMES.filter((g) => g.mode === "two-player");

  const challengeItems: FiveMinuteChallengeItem[] = rawChallenges
    .map((challenge) => {
      const drawing = cardById.get(challenge.drawingId);
      if (!drawing) return null;
      return { challenge, drawing };
    })
    .filter((item): item is FiveMinuteChallengeItem => item !== null);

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
        catalogIndex={catalogIndex}
        categories={categories}
        categoryNames={categoryNames}
        contentMode={mode}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          {/* 1. Intro & playful mashup spinner */}
          <section
            id="fun-intro"
            className="border-b border-border bg-yellow/25 py-6 sm:py-10"
          >
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Fun Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                <Badge variant="yellow" size="sm" className="w-fit">
                  {FUN_GAMES.length} sketch games · {soloGames.length} solo,{" "}
                  {twoPlayerGames.length} two-player
                </Badge>
                <h1 className="font-display font-extrabold text-ink">
                  Fun Things to Draw
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Invent a cloud pet, trade a drawing with a friend, or turn an
                  ordinary object into a character using playful rules.
                </p>
                {isHrefEnabled("/things-to-draw-when-bored", mode) && (
                  <Link
                    href="/things-to-draw-when-bored"
                    className="inline-flex w-fit min-h-9 items-center gap-1.5 text-sm font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    <span>Need quick solo sketches instead? Open Bored</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>

              <FunMashupSpinner drawings={drawingCards} />
            </Container>
          </section>

          {/* 2. Solo games */}
          <section
            id="solo-games"
            aria-labelledby="solo-games-heading"
            className="py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="solo-games-heading"
                eyebrow={
                  <Badge
                    variant="mint"
                    icon={<User className="size-3.5" aria-hidden="true" />}
                  >
                    Solo Games
                  </Badge>
                }
                title="Solo games"
                description="Three playful character-building prompts you can run on any open margin."
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {soloGames.map((game) => (
                  <article
                    key={game.id}
                    className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <Badge variant="mint" size="sm" className="w-fit">
                      {game.participants}
                    </Badge>
                    <h3 className="font-display text-lg leading-6 font-extrabold text-ink">
                      {game.title}
                    </h3>
                    <p className="text-sm leading-5 text-ink-secondary">
                      <span className="font-bold text-ink">Rules:</span>{" "}
                      {game.rules}
                    </p>
                    <p className="text-sm leading-5 text-ink-secondary">
                      <span className="font-bold text-ink">Stop when:</span>{" "}
                      {game.stoppingPoint}
                    </p>
                    <p className="mt-auto rounded-button bg-mint/45 px-3 py-2 text-xs leading-5 text-ink">
                      <span className="font-bold">Example result:</span>{" "}
                      {game.workedResult}
                    </p>
                  </article>
                ))}
              </div>
            </Container>
          </section>

          {/* 3. Two-player swaps */}
          <section
            id="two-player-swaps"
            aria-labelledby="two-player-swaps-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="two-player-swaps-heading"
                eyebrow={
                  <Badge
                    variant="lavender"
                    icon={<Users className="size-3.5" aria-hidden="true" />}
                  >
                    Two Players
                  </Badge>
                }
                title="Two-player swaps"
                description="Grab one sheet of paper each (or fold one sheet into thirds) and trade half-finished doodles."
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {twoPlayerGames.map((game) => (
                  <article
                    key={game.id}
                    className="flex flex-col gap-2.5 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <Badge variant="lavender" size="sm" className="w-fit">
                      {game.participants}
                    </Badge>
                    <h3 className="font-display text-lg leading-6 font-extrabold text-ink">
                      {game.title}
                    </h3>
                    <p className="text-sm leading-5 text-ink-secondary">
                      <span className="font-bold text-ink">Rules:</span>{" "}
                      {game.rules}
                    </p>
                    <p className="text-sm leading-5 text-ink-secondary">
                      <span className="font-bold text-ink">Stop when:</span>{" "}
                      {game.stoppingPoint}
                    </p>
                    <p className="mt-auto rounded-button bg-lavender/60 px-3 py-2 text-xs leading-5 text-ink">
                      <span className="font-bold">Example result:</span>{" "}
                      {game.workedResult}
                    </p>
                  </article>
                ))}
              </div>
            </Container>
          </section>

          {/* 4. One-line challenges */}
          <section
            id="one-line-challenges"
            aria-labelledby="one-line-challenges-heading"
            className="border-t border-border py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="one-line-challenges-heading"
                title="One-line challenges"
                description="Keep your pencil tip touching the paper from start to finish."
              />
              <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {ONE_LINE_FUN_CHALLENGES.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <Sparkles
                      className="size-5 text-teal"
                      aria-hidden="true"
                    />
                    <p className="text-sm leading-6 font-bold text-ink">
                      {item.prompt}
                    </p>
                    <p className="text-xs leading-5 text-ink-secondary">
                      {item.stop}
                    </p>
                  </li>
                ))}
              </ul>
            </Container>
          </section>

          {/* 5. Odd combinations */}
          <section
            id="odd-combinations"
            aria-labelledby="odd-combinations-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                id="odd-combinations-heading"
                title="Odd combinations"
                description="Mix one pick from each column to invent a cloud pet or unusual mashup."
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-card-lg border border-border bg-mint/45 p-5">
                  <h3 className="mb-2 font-display text-sm font-extrabold tracking-[0.04em] text-teal uppercase">
                    1. Pick a Body Shape
                  </h3>
                  <ul className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                    {ODD_COMBO_COLUMNS.bodies.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-card-lg border border-border bg-coral/30 p-5">
                  <h3 className="mb-2 font-display text-sm font-extrabold tracking-[0.04em] text-ink uppercase">
                    2. Add One Feature
                  </h3>
                  <ul className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                    {ODD_COMBO_COLUMNS.features.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-card-lg border border-border bg-lavender/65 p-5">
                  <h3 className="mb-2 font-display text-sm font-extrabold tracking-[0.04em] text-ink uppercase">
                    3. Give It a Prop
                  </h3>
                  <ul className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                    {ODD_COMBO_COLUMNS.props.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </Container>
          </section>

          {/* 6. Five-minute challenge */}
          {challengeItems.length > 0 && (
            <div id="fun-challenges" className="border-t border-border">
              <FiveMinuteChallenge
                items={challengeItems}
                promptGeneratorHref={
                  isHrefEnabled("/drawing-prompt-generator", mode)
                    ? "/drawing-prompt-generator"
                    : null
                }
              />
            </div>
          )}

          {/* 7. Related collections */}
          <section
            id="related-collections"
            aria-labelledby="related-collections-heading"
            className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
          >
            <Container className="flex flex-col gap-5">
              <SectionHeading
                level={2}
                id="related-collections-heading"
                title="Related Collections"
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
