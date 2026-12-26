import type {
  CategoryId,
  Difficulty,
  DrawingImage,
  DrawingInstruction,
  DrawingMood,
  DrawingStyle,
} from "@/schemas/drawing.schema";

export type {
  CategoryId,
  ContentStatus,
  Difficulty,
  Drawing,
  DrawingAssetSource,
  DrawingImage,
  DrawingInput,
  DrawingInstruction,
  DrawingMood,
  DrawingReview,
  DrawingStyle,
} from "@/schemas/drawing.schema";

export type { Category, CategoryTheme } from "@/schemas/category.schema";

export type {
  Collection,
  CollectionFilters,
  CollectionSeo,
} from "@/schemas/collection.schema";

export type { HomepageContent } from "@/schemas/homepage.schema";
export type { DrawingChallenge } from "@/schemas/challenge.schema";
export type { MiniGuide } from "@/schemas/guide.schema";

export interface DrawingQueryOptions {
  category?: CategoryId;
  collection?: string;
  difficulty?: Difficulty;
  style?: DrawingStyle;
  mood?: DrawingMood;
  tag?: string;
  maxMinutes?: number;
  featuredOnly?: boolean;
  includeDrafts?: boolean;
  requireVerifiedTime?: boolean;
  search?: string;
}

/**
 * Ultra-compact selection index entry shipped once to client providers for
 * filtering, rolling, searching, and validating saved IDs across 120–600+
 * drawings without serializing full instructions, variations, or images.
 */
export interface CatalogIndexEntry {
  id: string;
  title: string;
  shortTitle: string;
  category: CategoryId;
  collections: string[];
  difficulty: Difficulty;
  estimatedMinutes: number;
  verifiedMinutes: number | null;
  styles: DrawingStyle[];
  moods: DrawingMood[];
  tags: string[];
  aliases: string[];
}

/**
 * Lightweight client-safe projection for gallery cards, carousels, and
 * generator previews. Excludes internal editorial/review metadata.
 */
export interface PublicDrawingCard {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  category: CategoryId;
  collections: string[];
  difficulty: Difficulty;
  estimatedMinutes: number;
  verifiedMinutes: number | null;
  styles: DrawingStyle[];
  moods: DrawingMood[];
  tags: string[];
  image: DrawingImage;
  startingTip: string;
  featured: boolean;
}

/**
 * Client-safe detail view projection excluding editorial workflow fields
 * (`status`, `review`, `assetSource`, `editorialOrder`).
 */
export interface PublicDrawingDetail extends PublicDrawingCard {
  aliases: string[];
  startingShapes: string[];
  outlineImage: DrawingImage | null;
  instructions: DrawingInstruction[];
  variations: string[];
  challenge: string;
  relatedDrawingIds: string[];
  guideSlug: string | null;
}
