import { z } from "zod";
import { categoryIdSchema, slugSchema } from "./drawing.schema";

export const homepageSchema = z
  .object({
    hero: z
      .object({
        eyebrow: z.string().trim().min(1, "Hero eyebrow must not be empty"),
        title: z.string().trim().min(1, "Hero title must not be empty"),
        description: z
          .string()
          .trim()
          .min(1, "Hero description must not be empty"),
        featuredDrawingIds: z.array(slugSchema).min(1),
      })
      .strict(),
    featuredCategoryIds: z.array(categoryIdSchema).min(1),
    featuredCollectionIds: z.array(slugSchema).min(1),
    starterDrawingIds: z.array(slugSchema).min(1),
  })
  .strict();

export type HomepageContent = z.output<typeof homepageSchema>;
