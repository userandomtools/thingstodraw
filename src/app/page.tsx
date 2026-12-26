import { AppShell } from "@/components/layout/app-shell";
import { CategoryExplorer } from "@/components/home/category-explorer";
import {
  DrawingGuidesSection,
  type DrawingGuideItem,
} from "@/components/home/drawing-guides-section";
import { EasyDrawingsSection } from "@/components/home/easy-drawings-section";
import { FaqSection } from "@/components/home/faq-section";
import {
  FeaturedCollections,
  type FeaturedCollectionItem,
} from "@/components/home/featured-collections";
import {
  FiveMinuteChallenge,
  type FiveMinuteChallengeItem,
} from "@/components/home/five-minute-challenge";
import { HomeHero } from "@/components/home/home-hero";
import { SeeHowItStarts } from "@/components/home/see-how-it-starts";
import { SiteFooter } from "@/components/layout/site-footer";
import { getEnabledCategories } from "@/lib/categories";
import { getAllChallenges } from "@/lib/challenges";
import { getHomepageSeedCollections } from "@/lib/collections";
import {
  getHomepageSeedDrawings,
  toPublicDrawingCard,
  toPublicDrawingDetail,
} from "@/lib/drawings";
import { getAllMiniGuides } from "@/lib/guides";
import { getHomepageContent } from "@/lib/validate-database";
import type { Drawing, PublicDrawingCard } from "@/types/content";

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Things to Draw Today",
  url: "https://thingstodrawtoday.com",
  description:
    "Browse illustrated drawing ideas, roll a surprise prompt or pick an easy sketch. See the first shapes and try a playful variation.",
};

export default function HomePage() {
  const homepage = getHomepageContent();
  const categories = getEnabledCategories();
  const rawDrawings = getHomepageSeedDrawings();
  const rawCollections = getHomepageSeedCollections();
  const rawChallenges = getAllChallenges();
  const rawGuides = getAllMiniGuides();

  const drawingDetails = rawDrawings.map(toPublicDrawingDetail);
  const drawingCards = rawDrawings.map(toPublicDrawingCard);
  const cardById = new Map<string, PublicDrawingCard>(
    drawingCards.map((card) => [card.id, card]),
  );
  const rawById = new Map<string, Drawing>(
    rawDrawings.map((drawing) => [drawing.id, drawing]),
  );

  const categoryNames = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  ) as Record<string, string>;

  const defaultDrawingId =
    rawDrawings.find((d) => d.id === "sleepy-tabby-cat")?.id ??
    homepage.hero.featuredDrawingIds.find((id) => rawById.has(id)) ??
    rawDrawings[0]?.id ??
    "";

  const easyDrawingsAll = drawingCards.filter(
    (drawing) => drawing.difficulty === "easy",
  );
  const initialEasyDrawings = homepage.starterDrawingIds
    .map((id) => cardById.get(id))
    .filter(
      (item): item is PublicDrawingCard =>
        item !== undefined && item.difficulty === "easy",
    );

  const collectionById = new Map(
    rawCollections.map((collection) => [collection.id, collection]),
  );

  const featuredCollectionItems: FeaturedCollectionItem[] =
    homepage.featuredCollectionIds
      .map((id) => collectionById.get(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .map((collection) => {
        const coverDrawings = collection.coverDrawingIds
          .map((id) => cardById.get(id))
          .filter((item): item is PublicDrawingCard => Boolean(item));

        const seen = new Set<string>();
        const memberCards: PublicDrawingCard[] = [];
        const addCard = (card: PublicDrawingCard | undefined) => {
          if (!card || seen.has(card.id)) return;
          seen.add(card.id);
          memberCards.push(card);
        };

        for (const id of collection.curatedDrawingIds) {
          addCard(cardById.get(id));
        }
        for (const card of drawingCards) {
          if (card.collections.includes(collection.id)) {
            addCard(card);
          }
        }

        return {
          collection,
          coverDrawings,
          drawings: memberCards,
        };
      });

  const ringedPlanetCard = cardById.get("ringed-planet") ?? null;

  const challengeItems: FiveMinuteChallengeItem[] = rawChallenges
    .map((challenge) => {
      const drawing = cardById.get(challenge.drawingId);
      if (!drawing) return null;
      return { challenge, drawing };
    })
    .filter((item): item is FiveMinuteChallengeItem => item !== null);

  const guideItems: DrawingGuideItem[] = rawGuides
    .map((guide) => {
      const illustration = cardById.get(guide.illustrationDrawingId);
      if (!illustration) return null;
      return { guide, illustration };
    })
    .filter((item): item is DrawingGuideItem => item !== null);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(WEBSITE_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      <a
        href="#main-content"
        className="sr-only fixed top-3 left-3 z-50 rounded-button bg-ink px-4 py-2.5 text-sm font-bold text-paper shadow-card focus:not-sr-only focus:outline-2 focus:outline-offset-2 focus:outline-yellow"
      >
        Skip to main content
      </a>

      <AppShell
        drawings={drawingDetails}
        categories={categories}
        categoryNames={categoryNames}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          <HomeHero
            title={homepage.hero.title}
            description={homepage.hero.description}
            drawings={drawingDetails}
            categories={categories}
            defaultDrawingId={defaultDrawingId}
          />

          <CategoryExplorer
            categories={categories}
            drawings={drawingCards}
          />

          <EasyDrawingsSection
            initialDrawings={initialEasyDrawings}
            allEasyDrawings={easyDrawingsAll}
            categoryNames={categoryNames}
          />

          <FeaturedCollections
            items={featuredCollectionItems}
            categoryNames={categoryNames}
          />

          {ringedPlanetCard && <SeeHowItStarts drawing={ringedPlanetCard} />}

          {challengeItems.length > 0 && (
            <FiveMinuteChallenge items={challengeItems} />
          )}

          {guideItems.length > 0 && <DrawingGuidesSection items={guideItems} />}

          <FaqSection />
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
