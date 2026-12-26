import { z } from "zod";
import { categoryIdSchema, slugSchema } from "./drawing.schema";

export const categoryThemeSchema = z.enum([
  "mint",
  "yellow",
  "lavender",
  "coral",
  "teal",
  "neutral",
]);

export const categorySchema = z
  .object({
    id: categoryIdSchema,
    name: z.string().trim().min(1, "Category name must not be empty"),
    slug: slugSchema,
    description: z
      .string()
      .trim()
      .min(1, "Category description must not be empty"),
    thumbnailDrawingId: slugSchema,
    theme: categoryThemeSchema,
    editorialOrder: z.number().int().positive(),
    landingPage: z
      .string()
      .trim()
      .min(1)
      .refine((value) => value.startsWith("/"), {
        message: "landingPage must start with /",
      })
      .nullable(),
    enabled: z.boolean(),
  })
  .strict();

export const categoryListSchema = z.array(categorySchema);

export type CategoryTheme = z.output<typeof categoryThemeSchema>;
export type Category = z.output<typeof categorySchema>;
