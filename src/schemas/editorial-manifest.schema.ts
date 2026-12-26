import { z } from "zod";
import {
  categoryIdSchema,
  difficultySchema,
  slugSchema,
} from "./drawing.schema";

/**
 * Separate schema for pending editorial briefs and review evidence.
 * Deliberately distinct from `drawingSchema` so unfinished idea lists are
 * never cast to `Drawing[]` or imported into public runtime catalogs.
 */
export const pendingBriefSchema = z
  .object({
    briefId: slugSchema,
    proposedTitle: z.string().trim().min(1),
    category: categoryIdSchema,
    targetDifficulty: difficultySchema,
    targetCollections: z.array(slugSchema),
    poseBrief: z.string().trim().min(1),
    stage: z.enum(["idea", "briefed", "art-pending", "ready-for-catalog"]),
    notes: z.string().trim().optional(),
  })
  .strict();

export const reviewEvidenceSchema = z
  .object({
    drawingId: slugSchema,
    check: z.enum([
      "illustrationApproved",
      "instructionsApproved",
      "difficultyVerified",
      "timeVerified",
    ]),
    passed: z.boolean(),
    recordedAt: z.string().trim().min(1),
    note: z.string().trim().min(1),
  })
  .strict();

export const editorialManifestSchema = z
  .object({
    schemaVersion: z.literal(1),
    pendingBriefs: z.array(pendingBriefSchema),
    reviewEvidence: z.array(reviewEvidenceSchema),
  })
  .strict();

export type PendingBrief = z.output<typeof pendingBriefSchema>;
export type ReviewEvidence = z.output<typeof reviewEvidenceSchema>;
export type EditorialManifest = z.output<typeof editorialManifestSchema>;
