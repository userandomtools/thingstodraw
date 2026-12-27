import { z } from "zod";
import {
  categoryIdSchema,
  difficultySchema,
  slugSchema,
} from "./drawing.schema";

const nonEmptyText = (label: string) =>
  z.string().trim().min(1, `${label} must not be empty`);

export const sketchIdeaSchema = z
  .object({
    id: slugSchema,
    title: nonEmptyText("Title"),
    category: categoryIdSchema,
    difficulty: difficultySchema,
    description: nonEmptyText("Description"),
    startingShapes: z
      .array(nonEmptyText("Starting shape"))
      .min(1, "Include at least one starting shape"),
    startingTip: nonEmptyText("Starting tip"),
    steps: z
      .array(nonEmptyText("Step"))
      .min(3, "Include at least 3 drawing steps")
      .max(6),
    variation: nonEmptyText("Variation"),
  })
  .strict();

export const sketchIdeaListSchema = z.array(sketchIdeaSchema);

export type SketchIdea = z.output<typeof sketchIdeaSchema>;
