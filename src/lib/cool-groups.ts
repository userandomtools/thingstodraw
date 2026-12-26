import type { PublicDrawingCard } from "@/types/content";

export interface CoolGroup {
  id: "space-and-movement" | "shadows-and-form" | "creatures-and-crystals";
  title: string;
  description: string;
  drawings: PublicDrawingCard[];
}

export interface CoolGroupingResult {
  groups: CoolGroup[];
  coverage: {
    totalCool: number;
    categoryCount: number;
    nonEmptyGroupCount: number;
  };
}

/**
 * Dynamically groups drawings curated inside `cool-things-to-draw` without
 * hardcoded ID lists and with strict deduplication across sibling sections.
 */
export function buildCoolGroups(
  cards: readonly PublicDrawingCard[],
): CoolGroupingResult {
  const seen = new Set<string>();
  const coolCards: PublicDrawingCard[] = [];

  for (const card of cards) {
    if (!card.collections.includes("cool-things-to-draw")) continue;
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    coolCards.push(card);
  }

  const specs: Array<Omit<CoolGroup, "drawings">> = [
    {
      id: "space-and-movement",
      title: "Space and movement",
      description:
        "Wrap-around rings, diagonal tilt, and curved flight trails add instant motion.",
    },
    {
      id: "shadows-and-form",
      title: "Objects with shadows and form",
      description:
        "Faceted light, soft shadows, and gentle hatching ticks turn flat outlines solid.",
    },
    {
      id: "creatures-and-crystals",
      title: "Imaginative creatures and texture",
      description:
        "Layer overlapping wings, scales, and organic contours over simple base ovals.",
    },
  ];

  const groups: CoolGroup[] = specs.map((spec) => ({
    ...spec,
    drawings: [],
  }));
  const groupById = new Map(groups.map((g) => [g.id, g]));

  for (const card of coolCards) {
    if (
      card.category === "space" ||
      card.tags.some((t) => t === "flying" || t === "airplane" || t === "motion")
    ) {
      groupById.get("space-and-movement")!.drawings.push(card);
    } else if (card.category === "objects" || card.styles.includes("shaded")) {
      groupById.get("shadows-and-form")!.drawings.push(card);
    } else {
      groupById.get("creatures-and-crystals")!.drawings.push(card);
    }
  }

  const nonEmptyGroups = groups.filter((g) => g.drawings.length > 0);
  const categoriesCovered = new Set(coolCards.map((c) => c.category));

  return {
    groups: nonEmptyGroups,
    coverage: {
      totalCool: coolCards.length,
      categoryCount: categoriesCovered.size,
      nonEmptyGroupCount: nonEmptyGroups.length,
    },
  };
}
