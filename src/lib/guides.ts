import guidesRaw from "@/data/guides.json";
import { miniGuideListSchema } from "@/schemas/guide.schema";
import type { MiniGuide } from "@/types/content";

const ALL_GUIDES: readonly MiniGuide[] = miniGuideListSchema.parse(guidesRaw);

export function getAllMiniGuides(): readonly MiniGuide[] {
  return ALL_GUIDES;
}

/**
 * Returns only mini guides whose illustration and try-it drawing are both
 * present in the active visible pool.
 */
export function filterVisibleMiniGuides(
  guides: readonly MiniGuide[],
  visibleDrawingIds: ReadonlySet<string>,
): MiniGuide[] {
  return guides.filter(
    (guide) =>
      visibleDrawingIds.has(guide.illustrationDrawingId) &&
      visibleDrawingIds.has(guide.tryDrawingId),
  );
}
