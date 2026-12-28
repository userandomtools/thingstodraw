import promptVocabularyRaw from "@/data/prompt-vocabulary.json";
import type { ContentMode } from "./content-mode";
import { getAllDrawings, getVisibleDrawings } from "./drawings";
import { getAllSketchIdeas } from "./sketch-ideas";

/**
 * Descending verified milestone ladder for homepage discovery claims.
 * A claim such as "325+" activates ONLY when at least that many genuinely
 * distinct drawing subjects are publicly accessible from the homepage.
 */
export const CONTENT_MILESTONES = [500, 325, 300, 250, 200, 150, 100, 50] as const;

export interface VerifiedHomepageCounts {
  /** Published (or preview-visible) illustrated drawing records. */
  publishedIllustratedDrawings: number;
  /** Published written sketch exercises rendered inside Category Explorer. */
  publishedWrittenExercises: number;
  /** Deduplicated union of visible illustrated drawings + written exercises. */
  uniqueDrawingSubjects: number;
  /** Unpublished or non-public records strictly excluded from claims. */
  draftDrawingsExcluded: number;
  /** Theoretical prompt-generator combinations strictly excluded from claims. */
  generatedPromptCombosExcluded: number;
  /** Active stable milestone label (e.g. "150+"), or null below 50. */
  milestoneLabel: string | null;
}

export function resolveMilestoneLabel(distinctCount: number): string | null {
  for (const milestone of CONTENT_MILESTONES) {
    if (distinctCount >= milestone) {
      return `${milestone}+`;
    }
  }
  return null;
}

function countExcludedPromptCombinations(): number {
  const vocab = promptVocabularyRaw as {
    subjects?: unknown[];
    settings?: unknown[];
    constraints?: unknown[];
  };
  const s = Array.isArray(vocab.subjects) ? vocab.subjects.length : 0;
  const g = Array.isArray(vocab.settings) ? vocab.settings.length : 0;
  const c = Array.isArray(vocab.constraints) ? vocab.constraints.length : 0;
  return s * g * c;
}

export function getVerifiedHomepageCounts(
  mode: ContentMode = "public",
): VerifiedHomepageCounts {
  const visibleDrawings = getVisibleDrawings(mode);
  const allDrawings = getAllDrawings();
  const writtenIdeas = getAllSketchIdeas();

  const visibleIds = new Set(visibleDrawings.map((d) => d.id));
  const uniqueIds = new Set<string>(visibleIds);
  for (const idea of writtenIdeas) {
    uniqueIds.add(idea.id);
  }

  return {
    publishedIllustratedDrawings: visibleDrawings.length,
    publishedWrittenExercises: writtenIdeas.length,
    uniqueDrawingSubjects: uniqueIds.size,
    draftDrawingsExcluded: allDrawings.length - visibleDrawings.length,
    generatedPromptCombosExcluded: countExcludedPromptCombinations(),
    milestoneLabel: resolveMilestoneLabel(uniqueIds.size),
  };
}

export function buildHomepageSeoCopy(mode: ContentMode = "public"): {
  title: string;
  description: string;
  counts: VerifiedHomepageCounts;
} {
  const counts = getVerifiedHomepageCounts(mode);
  const prefix = counts.milestoneLabel ? `${counts.milestoneLabel} ` : "";

  return {
    title: `${prefix}Things to Draw Today – Easy, Cute & Cool Drawing Ideas`,
    description: counts.milestoneLabel
      ? `Browse ${counts.milestoneLabel} easy, cute and cool things to draw, from animals and flowers to fun doodles. Pick a drawing idea or try the random generator.`
      : "Browse easy, cute and cool things to draw, from animals and flowers to fun doodles. Pick a drawing idea or try the random generator.",
    counts,
  };
}
