import type { Metadata } from "next";
import { Sparkles, Users } from "lucide-react";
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
import { getAllChallenges } from "@/lib/challenges";
import {
  getHomepageSeedDrawings,
  toPublicDrawingCard,
  toPublicDrawingDetail,
} from "@/lib/drawings";
import type { PublicDrawingCard } from "@/types/content";

const PAGE_URL = "https://thingstodrawtoday.com/fun-things-to-draw";
const PAGE_TITLE =
  "Fun Things to Draw – Playful Prompts, Combos & Drawing Games";
const PAGE_DESCRIPTION =
  "Spark creative play with two-object drawing mashups, tiny creature formulas, one-line challenges, and screen-free drawing games for two people.";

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
    { "@type": "ListItem", position: 2, name: "Fun Things to Draw", item: PAGE_URL },
  ],
};

const TWO_PLAYER_GAMES = [
  {
    title: "Fold-and-Pass Creature",
    rule: "Fold paper into thirds. Person 1 draws a head and neck marks; Person 2 draws the body; Person 1 finishes the feet and unfolds the reveal.",
  },
  {
    title: "One-Shape Relay",
    rule: "Start with one squiggle or oval. Take turns adding a single line or shape until both players agree the doodle is finished.",
  },
  {
    title: "Blind Swap Sketch",
    rule: "Describe an everyday object out loud using only basic shapes while your partner draws it without naming the object.",
  },
] as const;

const ONE_LINE_CHALLENGES = [
  "Trace a sleepy cat curled into one continuous spiral.",
  "Draw a teacup and steam curl without lifting your pencil.",
  "Sketch a mushroom cap, stem, and grass tufts in a single path.",
] as const;

const PERSONALITY_OBJECTS = [
  "Give a short yellow pencil sleepy eyebrows and a tired sigh.",
  "Draw a teacup pretending to be a royal teapot with a tiny crown.",
  "Give a folded paper airplane determined eyes racing toward a star.",
] as const;

const RELATED_LINKS: readonly RelatedCollectionLink[] = [
  {
    title: "Things to Draw When Bored",
    description: "Quick pace-based prompts when you want an instant start.",
    href: "/things-to-draw-when-bored",
    tone: "mint",
  },
  {
    title: "Cool Things to Draw",
    description: "Visual tricks for motion, wrap-around depth, and shading.",
    href: "/cool-things-to-draw",
    tone: "lavender",
  },
  {
    title: "Cute Things to Draw",
    description: "Soft rounded shapes, smiles, and cozy creature ideas.",
    href: "/cute-things-to-draw",
    tone: "coral",
  },
];

export default function FunThingsToDrawPage() {
  const categories = getEnabledCategories();
  const rawDrawings = getHomepageSeedDrawings();
  const rawChallenges = getAllChallenges();
  const drawingDetails = rawDrawings.map(toPublicDrawingDetail);
  const drawingCards = rawDrawings.map(toPublicDrawingCard);
  const cardById = new Map<string, PublicDrawingCard>(
    drawingCards.map((c) => [c.id, c]),
  );
  const categoryNames = Object.fromEntries(
    categories.map((c) => [c.id, c.name]),
  ) as Record<string, string>;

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
        drawings={drawingDetails}
        categories={categories}
        categoryNames={categoryNames}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          {/* 1–3. Featured playful combo spinner */}
          <section className="border-b border-border bg-yellow/25 py-6 sm:py-10">
            <Container className="flex flex-col gap-5">
              <PageBreadcrumbs
                items={[
                  { label: "Home", href: "/" },
                  { label: "Fun Things to Draw" },
                ]}
              />
              <div className="flex flex-col gap-2">
                <Badge variant="mint" size="sm" className="w-fit">
                  Draft Collection · Creative Play
                </Badge>
                <h1 className="font-display font-extrabold text-ink">
                  Fun Things to Draw
                </h1>
                <p className="max-w-[56ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
                  Combine two unexpected subjects, invent tiny creatures, or
                  play quick pen-and-paper games with a friend.
                </p>
              </div>

              <FunMashupSpinner drawings={drawingCards} />
            </Container>
          </section>

          {/* 4. Invent a tiny creature */}
          <section className="py-[var(--section-space)]">
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                title="Invent a Tiny Creature"
                description="Mix one pick from each column to design an original sketchbook character."
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-card-lg border border-border bg-mint/45 p-5">
                  <h3 className="mb-2 font-display text-sm font-extrabold tracking-[0.04em] text-teal uppercase">
                    1. Pick a Body Shape
                  </h3>
                  <ul className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                    <li>Plump pear</li>
                    <li>Floating arch</li>
                    <li>Wide oval bean</li>
                  </ul>
                </div>
                <div className="rounded-card-lg border border-border bg-coral/30 p-5">
                  <h3 className="mb-2 font-display text-sm font-extrabold tracking-[0.04em] text-ink uppercase">
                    2. Add One Feature
                  </h3>
                  <ul className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                    <li>Stubby dragon wings</li>
                    <li>Oversized mushroom cap</li>
                    <li>Curled tabby tail</li>
                  </ul>
                </div>
                <div className="rounded-card-lg border border-border bg-lavender/65 p-5">
                  <h3 className="mb-2 font-display text-sm font-extrabold tracking-[0.04em] text-ink uppercase">
                    3. Give It a Prop
                  </h3>
                  <ul className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
                    <li>Tiny daisy teacup</li>
                    <li>Short yellow pencil</li>
                    <li>Orbiting yellow star</li>
                  </ul>
                </div>
              </div>
            </Container>
          </section>

          {/* 5. Drawing games for two people */}
          <section className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]">
            <Container className="flex flex-col gap-6">
              <SectionHeading
                level={2}
                eyebrow={
                  <Badge
                    variant="lavender"
                    icon={<Users className="size-3.5" aria-hidden="true" />}
                  >
                    Two Players
                  </Badge>
                }
                title="Drawing Games for Two People"
                description="All you need is one sheet of paper and two pencils."
              />
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {TWO_PLAYER_GAMES.map((game) => (
                  <article
                    key={game.title}
                    className="flex flex-col gap-2 rounded-card-lg border border-border bg-surface p-5 shadow-subtle"
                  >
                    <h3 className="font-display text-lg font-extrabold text-ink">
                      {game.title}
                    </h3>
                    <p className="text-sm leading-6 text-ink-secondary">
                      {game.rule}
                    </p>
                  </article>
                ))}
              </div>
            </Container>
          </section>

          {/* 6–7. One-line challenges & objects with personality */}
          <section className="border-t border-border py-[var(--section-space)]">
            <Container className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle sm:p-6">
                <h2 className="font-display text-xl font-extrabold text-ink">
                  One-Line Drawing Challenges
                </h2>
                <ul className="flex flex-col gap-2.5 text-sm leading-6 text-ink-secondary">
                  {ONE_LINE_CHALLENGES.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Sparkles className="mt-1 size-4 shrink-0 text-teal" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-3 rounded-card-lg border border-border bg-surface p-5 shadow-subtle sm:p-6">
                <h2 className="font-display text-xl font-extrabold text-ink">
                  Draw an Object With a Personality
                </h2>
                <ul className="flex flex-col gap-2.5 text-sm leading-6 text-ink-secondary">
                  {PERSONALITY_OBJECTS.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <Sparkles className="mt-1 size-4 shrink-0 text-teal" aria-hidden="true" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Container>
          </section>

          {/* 8. Random fun challenge */}
          {challengeItems.length > 0 && (
            <div className="border-t border-border bg-paper-muted/45">
              <FiveMinuteChallenge items={challengeItems} />
            </div>
          )}

          {/* 9. Related collections */}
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
