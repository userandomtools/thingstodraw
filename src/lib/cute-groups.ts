import type { PublicDrawingCard } from "@/types/content";

export interface CuteGroup {
  id: "cozy-animals" | "food-with-faces" | "tiny-doodles" | "friendly-fantasy";
  title: string;
  description: string;
  drawings: PublicDrawingCard[];
}

export interface CuteGroupingResult {
  groups: CuteGroup[];
  coverage: {
    totalCute: number;
    categoryCount: number;
    nonEmptyGroupCount: number;
  };
}

/**
 * Dynamically groups drawings explicitly curated inside the
 * `cute-things-to-draw` collection (never auto-tagging all food as cute).
 * Guarantees zero duplicate drawing IDs across sibling sections.
 */
export function buildCuteGroups(
  cards: readonly PublicDrawingCard[],
): CuteGroupingResult {
  const seen = new Set<string>();
  const cuteCards: PublicDrawingCard[] = [];

  for (const card of cards) {
    if (!card.collections.includes("cute-things-to-draw")) continue;
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    cuteCards.push(card);
  }

  const specs: Array<Omit<CuteGroup, "drawings">> = [
    {
      id: "cozy-animals",
      title: "Cozy animals",
      description:
        "Sleepy pets, rounded ears, and gentle curled poses that stay friendly on any page.",
    },
    {
      id: "food-with-faces",
      title: "Food with faces",
      description:
        "Curated smiling snacks and berry doodles (only food explicitly added to Cute appears here).",
    },
    {
      id: "tiny-doodles",
      title: "Tiny doodles",
      description:
        "Small everyday objects, plants, and cozy little shapes that pair nicely with simple expressions.",
    },
    {
      id: "friendly-fantasy",
      title: "Friendly fantasy creatures",
      description:
        "Stubby wings, wavy edges, and soft cheek marks keep mythical characters approachable.",
    },
  ];

  const groups: CuteGroup[] = specs.map((spec) => ({
    ...spec,
    drawings: [],
  }));
  const groupById = new Map(groups.map((g) => [g.id, g]));

  for (const card of cuteCards) {
    if (card.category === "animals") {
      groupById.get("cozy-animals")!.drawings.push(card);
    } else if (card.category === "food") {
      groupById.get("food-with-faces")!.drawings.push(card);
    } else if (card.category === "fantasy") {
      groupById.get("friendly-fantasy")!.drawings.push(card);
    } else {
      groupById.get("tiny-doodles")!.drawings.push(card);
    }
  }

  const nonEmptyGroups = groups.filter((g) => g.drawings.length > 0);
  const categoriesCovered = new Set(cuteCards.map((c) => c.category));

  return {
    groups: nonEmptyGroups,
    coverage: {
      totalCute: cuteCards.length,
      categoryCount: categoriesCovered.size,
      nonEmptyGroupCount: nonEmptyGroups.length,
    },
  };
}
