import { z } from "zod";
import {
  categoryIdSchema,
  contentStatusSchema,
  difficultySchema,
  drawingMoodSchema,
  drawingStyleSchema,
  slugSchema,
} from "./drawing.schema";

export const collectionSeoSchema = z
  .object({
    title: z.string().trim().min(1, "SEO title must not be empty"),
    description: z.string().trim().min(1, "SEO description must not be empty"),
  })
  .strict();

export const collectionFiltersSchema = z
  .object({
    category: z.array(categoryIdSchema).min(1).optional(),
    difficulty: z.array(difficultySchema).min(1).optional(),
    styles: z.array(drawingStyleSchema).min(1).optional(),
    moods: z.array(drawingMoodSchema).min(1).optional(),
    tags: z.array(slugSchema).min(1).optional(),
    maxMinutes: z.number().int().positive().max(180).optional(),
  })
  .strict();

export const collectionSchema = z
  .object({
    id: slugSchema,
    title: z.string().trim().min(1, "Collection title must not be empty"),
    slug: slugSchema,
    description: z
      .string()
      .trim()
      .min(1, "Collection description must not be empty"),
    primaryKeyword: z
      .string()
      .trim()
      .min(1, "Primary keyword must not be empty"),
    seo: collectionSeoSchema,
    coverDrawingIds: z.array(slugSchema),
    filters: collectionFiltersSchema,
    curatedDrawingIds: z.array(slugSchema),
    indexable: z.boolean(),
    status: contentStatusSchema,
  })
  .strict()
  .superRefine((collection, ctx) => {
    if (collection.indexable && collection.status !== "published") {
      ctx.addIssue({
        code: "custom",
        path: ["indexable"],
        message: `Collection "${collection.id}" can only be indexable when status is "published"`,
      });
    }

    if (
      new Set(collection.coverDrawingIds).size !==
      collection.coverDrawingIds.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["coverDrawingIds"],
        message: `Collection "${collection.id}" contains duplicate coverDrawingIds`,
      });
    }

    if (
      new Set(collection.curatedDrawingIds).size !==
      collection.curatedDrawingIds.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["curatedDrawingIds"],
        message: `Collection "${collection.id}" contains duplicate curatedDrawingIds`,
      });
    }
  });

export const collectionListSchema = z.array(collectionSchema);

export type CollectionSeo = z.output<typeof collectionSeoSchema>;
export type CollectionFilters = z.output<typeof collectionFiltersSchema>;
export type Collection = z.output<typeof collectionSchema>;
