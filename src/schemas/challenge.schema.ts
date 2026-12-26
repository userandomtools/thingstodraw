import { z } from "zod";
import { slugSchema } from "./drawing.schema";

export const challengeSchema = z
  .object({
    id: slugSchema,
    drawingId: slugSchema,
    title: z.string().trim().min(1, "Challenge title must not be empty"),
    prompt: z.string().trim().min(1, "Challenge prompt must not be empty"),
    startingSuggestion: z
      .string()
      .trim()
      .min(1, "Starting suggestion must not be empty"),
  })
  .strict();

export const challengeListSchema = z.array(challengeSchema).min(1);

export type DrawingChallenge = z.output<typeof challengeSchema>;
