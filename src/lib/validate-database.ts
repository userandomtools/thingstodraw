import homepageRaw from "@/data/homepage.json";
import { homepageSchema } from "@/schemas/homepage.schema";
import type { HomepageContent } from "@/types/content";
import { getAllCategories } from "./categories";
import { getAllCollections } from "./collections";
import { getAllDrawings } from "./drawings";

export interface DatabaseIntegrityReport {
  valid: boolean;
  counts: {
    drawings: number;
    categories: number;
    collections: number;
    draftDrawings: number;
    reviewedDrawings: number;
    publishedDrawings: number;
    indexableCollections: number;
  };
  errors: string[];
}

export function getHomepageContent(): HomepageContent {
  return homepageSchema.parse(homepageRaw);
}

/**
 * Validates cross-file references across drawings, categories, collections,
 * and homepage configuration. Filesystem asset checks for published records
 * run in `scripts/validate-data.mjs`.
 */
export function validateDatabaseIntegrity(): DatabaseIntegrityReport {
  const drawings = getAllDrawings();
  const categories = getAllCategories();
  const collections = getAllCollections();
  const homepage = getHomepageContent();

  const drawingIds = new Set(drawings.map((d) => d.id));
  const categoryIds = new Set(categories.map((c) => c.id));
  const collectionIds = new Set(collections.map((c) => c.id));

  const errors: string[] = [];

  for (const drawing of drawings) {
    if (!categoryIds.has(drawing.category)) {
      errors.push(
        `Drawing "${drawing.id}" references missing category "${drawing.category}"`,
      );
    }
    for (const collectionId of drawing.collections) {
      if (!collectionIds.has(collectionId)) {
        errors.push(
          `Drawing "${drawing.id}" references missing collection "${collectionId}"`,
        );
      }
    }
    for (const relatedId of drawing.relatedDrawingIds) {
      if (!drawingIds.has(relatedId)) {
        errors.push(
          `Drawing "${drawing.id}" references missing related drawing "${relatedId}"`,
        );
      }
    }
  }

  for (const category of categories) {
    if (!drawingIds.has(category.thumbnailDrawingId)) {
      errors.push(
        `Category "${category.id}" references missing thumbnail drawing "${category.thumbnailDrawingId}"`,
      );
    }
  }

  for (const collection of collections) {
    for (const coverId of collection.coverDrawingIds) {
      if (!drawingIds.has(coverId)) {
        errors.push(
          `Collection "${collection.id}" references missing cover drawing "${coverId}"`,
        );
      }
    }
    for (const curatedId of collection.curatedDrawingIds) {
      if (!drawingIds.has(curatedId)) {
        errors.push(
          `Collection "${collection.id}" references missing curated drawing "${curatedId}"`,
        );
      }
    }
  }

  for (const heroId of homepage.hero.featuredDrawingIds) {
    if (!drawingIds.has(heroId)) {
      errors.push(`Homepage hero references missing drawing "${heroId}"`);
    }
  }
  for (const starterId of homepage.starterDrawingIds) {
    if (!drawingIds.has(starterId)) {
      errors.push(
        `Homepage starterDrawingIds references missing drawing "${starterId}"`,
      );
    }
  }
  for (const categoryId of homepage.featuredCategoryIds) {
    if (!categoryIds.has(categoryId)) {
      errors.push(
        `Homepage featuredCategoryIds references missing category "${categoryId}"`,
      );
    }
  }
  for (const collectionId of homepage.featuredCollectionIds) {
    if (!collectionIds.has(collectionId)) {
      errors.push(
        `Homepage featuredCollectionIds references missing collection "${collectionId}"`,
      );
    }
  }

  return {
    valid: errors.length === 0,
    counts: {
      drawings: drawings.length,
      categories: categories.length,
      collections: collections.length,
      draftDrawings: drawings.filter((d) => d.status === "draft").length,
      reviewedDrawings: drawings.filter((d) => d.status === "reviewed").length,
      publishedDrawings: drawings.filter((d) => d.status === "published")
        .length,
      indexableCollections: collections.filter(
        (c) => c.indexable && c.status === "published",
      ).length,
    },
    errors,
  };
}
