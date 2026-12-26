import challengesRaw from "@/data/challenges.json";
import { challengeListSchema } from "@/schemas/challenge.schema";
import type { DrawingChallenge } from "@/types/content";

const ALL_CHALLENGES: readonly DrawingChallenge[] =
  challengeListSchema.parse(challengesRaw);

export function getAllChallenges(): readonly DrawingChallenge[] {
  return ALL_CHALLENGES;
}

/**
 * Returns only challenges whose target drawing is in the active visible pool.
 */
export function filterVisibleChallenges(
  challenges: readonly DrawingChallenge[],
  visibleDrawingIds: ReadonlySet<string>,
): DrawingChallenge[] {
  return challenges.filter((challenge) =>
    visibleDrawingIds.has(challenge.drawingId),
  );
}
