import { z } from "zod";
import { slugSchema } from "./drawing.schema";

export const miniGuideSchema = z
  .object({
    id: slugSchema,
    title: z.string().trim().min(1, "Guide title must not be empty"),
    summary: z.string().trim().min(1, "Guide summary must not be empty"),
    illustrationDrawingId: slugSchema,
    tips: z
      .array(
        z
          .object({
            heading: z.string().trim().min(1),
            body: z.string().trim().min(1),
          })
          .strict(),
      )
      .min(1),
    tryDrawingId: slugSchema,
    tryLabel: z.string().trim().min(1),
  })
  .strict();

export const miniGuideListSchema = z.array(miniGuideSchema).min(1);

export type MiniGuide = z.output<typeof miniGuideSchema>;
