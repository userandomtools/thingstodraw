import challengesRaw from "@/data/challenges.json";
import { challengeListSchema } from "@/schemas/challenge.schema";
import type { DrawingChallenge } from "@/types/content";

const ALL_CHALLENGES: readonly DrawingChallenge[] =
  challengeListSchema.parse(challengesRaw);

export function getAllChallenges(): readonly DrawingChallenge[] {
  return ALL_CHALLENGES;
}
