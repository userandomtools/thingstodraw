import guidesRaw from "@/data/guides.json";
import { miniGuideListSchema } from "@/schemas/guide.schema";
import type { MiniGuide } from "@/types/content";

const ALL_GUIDES: readonly MiniGuide[] = miniGuideListSchema.parse(guidesRaw);

export function getAllMiniGuides(): readonly MiniGuide[] {
  return ALL_GUIDES;
}
