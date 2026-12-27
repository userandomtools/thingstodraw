import type { Metadata } from "next";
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
import { filterVisibleChallenges, getAllChallenges } from "@/lib/challenges";
import {
  getVisibleCollections,
} from "@/lib/collections";
import { resolveContentMode } from "@/lib/content-mode";
import {
  assignDistinctCollectionCovers,
  EASY_SHELF_LIMIT,
  selectCuratedEasyShelf,
} from "@/lib/homepage-shelves";
import {
  getEnabledCollectionRouteMap,
  getEnabledSubjectHubRouteMap,
  getRouteDefinition,
  isRouteIdLinkEnabled,
  SITE_NAME,
  SITE_ORIGIN,
} from "@/lib/route-registry";
import {
  getVisibleDrawings,
  resolveDefaultDrawingId,
  toCatalogIndexEntries,
  toPublicDrawingCards,
  toPublicDrawingDetail,
} from "@/lib/drawings";
import { filterVisibleMiniGuides, getAllMiniGuides } from "@/lib/guides";
import { getGuideEntry } from "@/lib/guide-registry";
import { getAllSketchIdeasByCategory } from "@/lib/sketch-ideas";
import { getHomepageContent } from "@/lib/validate-database";
import type { DrawingImage, PublicDrawingCard } from "@/types/content";

const HOME_TITLE = "Things to Draw Today – Drawing Ideas & a Random Generator";
const HOME_DESCRIPTION =
  "Explore easy, cute and cool things to draw. Pick a subject or roll a random drawing idea, see the starting shapes and try a sketch of your own.";

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: SITE_ORIGIN,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_ORIGIN,
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [
      {
        url: "/images/branding/og-image.png",
        width: 1200,
        height: 630,
        alt: "Things to Draw Today sketchbook cards showing a sleepy tabby cat, smiling strawberry, and ringed planet",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/images/branding/og-image.png"],
  },
};

const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_ORIGIN,
  description: HOME_DESCRIPTION,
};

export default function HomePage() {
  const mode = resolveContentMode();
  const homepage = getHomepageContent();
  const categories = getEnabledCategories();
  const rawDrawings = getVisibleDrawings(mode);
  const rawCollections = getVisibleCollections(mode);
  const visibleDrawingIds = new Set(rawDrawings.map((d) => d.id));
  const visibleCollectionIds = new Set(rawCollections.map((c) => c.id));
  const rawChallenges = filterVisibleChallenges(
    getAllChallenges(),
    visibleDrawingIds,
  );
  const rawGuides = filterVisibleMiniGuides(
    getAllMiniGuides(),
    visibleDrawingIds,
  );

  const catalogIndex = toCatalogIndexEntries(rawDrawings, visibleCollectionIds);
  const drawingCards = toPublicDrawingCards(rawDrawings, visibleCollectionIds);
  const cardById = new Map<string, PublicDrawingCard>(
    drawingCards.map((card) => [card.id, card]),
  );

  const categoryNames = Object.fromEntries(
    categories.map((category) => [category.id, category.name]),
  ) as Record<string, string>;
  const ideasByCategory = getAllSketchIdeasByCategory();

  const easyExploreHref = isRouteIdLinkEnabled("easy-things-to-draw", mode)
    ? getRouteDefinition("easy-things-to-draw").path
    : null;
  const collectionRoutes = getEnabledCollectionRouteMap(mode);
  const categoryRoutes: Record<string, string> = {
    ...getEnabledSubjectHubRouteMap(categories, mode),
    ...(mode === "preview" &&
    isRouteIdLinkEnabled("objects-to-draw", mode)
      ? { objects: "/objects-to-draw" }
      : {}),
    ...(mode === "preview" &&
    isRouteIdLinkEnabled("animals-to-draw", mode)
      ? { animals: "/animals-to-draw" }
      : {}),
    ...(mode === "preview" &&
    isRouteIdLinkEnabled("nature-drawing-ideas", mode)
      ? { nature: "/nature-drawing-ideas" }
      : {}),
    ...(mode === "preview" &&
    isRouteIdLinkEnabled("space-drawing-ideas", mode)
      ? { space: "/space-drawing-ideas" }
      : {}),
    ...(mode === "preview" &&
    isRouteIdLinkEnabled("food-drawing-ideas", mode)
      ? { food: "/food-drawing-ideas" }
      : {}),
    ...(mode === "preview" &&
    isRouteIdLinkEnabled("fantasy-drawing-ideas", mode)
      ? { fantasy: "/fantasy-drawing-ideas" }
      : {}),
  };
  const promptGeneratorHref = isRouteIdLinkEnabled(
    "drawing-prompt-generator",
    mode,
  )
    ? getRouteDefinition("drawing-prompt-generator").path
    : null;

  const defaultDrawingId = resolveDefaultDrawingId(rawDrawings, [
    "sleepy-tabby-cat",
    ...homepage.hero.featuredDrawingIds,
  ]);
  const defaultRaw = rawDrawings.find((d) => d.id === defaultDrawingId);
  const initialDrawing = defaultRaw
    ? toPublicDrawingDetail(defaultRaw, {
        visibleDrawingIds,
        visibleCollectionIds,
      })
    : null;
  const categoryThumbnails = Object.fromEntries(
    categories
      .map((cat) => {
        const card = cardById.get(cat.thumbnailDrawingId);
        return card ? [cat.thumbnailDrawingId, card.image] : null;
      })
      .filter((entry): entry is [string, DrawingImage] => entry !== null),
  ) as Record<string, DrawingImage>;

  const easyDrawingsAll = drawingCards.filter(
    (drawing) => drawing.difficulty === "easy",
  );
  const categoryThumbnailIds = categories.map((cat) => cat.thumbnailDrawingId);
  const initialEasyDrawings = selectCuratedEasyShelf({
    easyDrawings: easyDrawingsAll,
    starterDrawingIds: homepage.starterDrawingIds,
    heroDrawingId: defaultDrawingId,
    categoryThumbnailIds,
    limit: EASY_SHELF_LIMIT,
  });

  const collectionById = new Map(
    rawCollections.map((collection) => [collection.id, collection]),
  );

  const selectedFeaturedCollections = homepage.featuredCollectionIds
    .map((id) => collectionById.get(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const featuredCollectionItems: FeaturedCollectionItem[] =
    assignDistinctCollectionCovers(selectedFeaturedCollections, drawingCards, 3)
      .map(({ collection, coverDrawings, memberDrawings }) => ({
        collection,
        coverDrawings,
        drawings: memberDrawings,
      }))
      .filter((item) => mode === "preview" || item.drawings.length > 0);

  const ringedPlanetCard = cardById.get("ringed-planet") ?? null;

  const challengeItems: FiveMinuteChallengeItem[] = rawChallenges
    .map((challenge) => {
      const drawing = cardById.get(challenge.drawingId);
      if (!drawing) return null;
      return { challenge, drawing };
    })
    .filter((item): item is FiveMinuteChallengeItem => item !== null);

  const guideItems: DrawingGuideItem[] = rawGuides
    .map((guide): DrawingGuideItem | null => {
      const illustration = cardById.get(guide.illustrationDrawingId);
      if (!illustration) return null;
      const entry = getGuideEntry(guide.id);
      const fullGuideHref =
        entry && isRouteIdLinkEnabled(entry.routeId, mode)
          ? getRouteDefinition(entry.routeId).path
          : null;
      return { guide, illustration, fullGuideHref };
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
        catalogIndex={catalogIndex}
        initialDetails={initialDrawing ? [initialDrawing] : []}
        categories={categories}
        categoryNames={categoryNames}
        contentMode={mode}
      >
        <main id="main-content" className="flex flex-1 flex-col">
          <HomeHero
            title={homepage.hero.title}
            description={homepage.hero.description}
            catalogIndex={catalogIndex}
            initialDrawing={initialDrawing}
            categoryThumbnails={categoryThumbnails}
            categories={categories}
            defaultDrawingId={defaultDrawingId}
            requireVerifiedTime={mode === "public"}
          />

          <CategoryExplorer
            categories={categories}
            drawings={drawingCards}
            ideasByCategory={ideasByCategory}
            categoryRoutes={categoryRoutes}
            hideEmptyCategories={mode === "public"}
          />

          <EasyDrawingsSection
            initialDrawings={initialEasyDrawings}
            allEasyDrawings={easyDrawingsAll}
            categoryNames={categoryNames}
            exploreHref={easyExploreHref}
          />

          <FeaturedCollections
            items={featuredCollectionItems}
            categoryNames={categoryNames}
            collectionRoutes={collectionRoutes}
          />

          {ringedPlanetCard && <SeeHowItStarts drawing={ringedPlanetCard} />}

          {challengeItems.length > 0 && (
            <FiveMinuteChallenge
              items={challengeItems}
              promptGeneratorHref={promptGeneratorHref}
            />
          )}

          {guideItems.length > 0 && <DrawingGuidesSection items={guideItems} />}

          <FaqSection contentMode={mode} />
        </main>
      </AppShell>

      <SiteFooter />
    </div>
  );
}
