import type { PublicDrawingCard } from "@/types/content";

export interface EasyShapeGroup {
  id:
    | "one-outline"
    | "circles-and-ovals"
    | "triangles-and-rectangles"
    | "easy-animals"
    | "food-and-objects";
  title: string;
  description: string;
  drawings: PublicDrawingCard[];
}

export interface EasyDrawingWithShapes
  extends Pick<PublicDrawingCard, "id" | "category" | "difficulty"> {
  startingShapes: readonly string[];
}

/**
 * Editorial pins only steer display priority; new easy records automatically
 * flow into the right group from `category` and `startingShapes` with zero
 * TSX changes.
 */
const SECTION_PINS: Record<EasyShapeGroup["id"], readonly string[]> = {
  "one-outline": ["happy-ghost"],
  "circles-and-ovals": ["ringed-planet", "pond-turtle", "spotted-mushroom"],
  "triangles-and-rectangles": ["short-yellow-pencil", "paper-airplane"],
  "easy-animals": ["sleepy-tabby-cat", "loaf-rabbit"],
  "food-and-objects": ["whole-pear", "smiling-strawberry", "open-envelope"],
};

const ONE_OUTLINE_SHAPES = new Set(["semicircle", "curve", "blob", "arc"]);
const ROUND_SHAPES = new Set(["circle", "oval", "dome"]);
const STRAIGHT_SHAPES = new Set(["triangle", "rectangle", "trapezoid", "cylinder"]);

function matchesGroup(
  drawing: EasyDrawingWithShapes,
  groupId: EasyShapeGroup["id"],
): boolean {
  switch (groupId) {
    case "one-outline":
      return drawing.startingShapes.some((s) => ONE_OUTLINE_SHAPES.has(s));
    case "circles-and-ovals":
      return drawing.startingShapes.some((s) => ROUND_SHAPES.has(s));
    case "triangles-and-rectangles":
      return drawing.startingShapes.some((s) => STRAIGHT_SHAPES.has(s));
    case "easy-animals":
      return drawing.category === "animals";
    case "food-and-objects":
      return drawing.category === "food" || drawing.category === "objects";
  }
}

export interface EasyGroupingResult {
  groups: EasyShapeGroup[];
  coverage: {
    totalEasy: number;
    categoryCount: number;
    nonEmptyGroupCount: number;
  };
}

/**
 * Groups eligible easy drawings into five descriptive shape/subject sections
 * with strict deduplication across sibling sections so no drawing ID ever
 * repeats on the page. Adding a new easy record requires zero TSX edits.
 */
export function buildEasyShapeGroups(
  cards: readonly PublicDrawingCard[],
  shapesById: ReadonlyMap<string, readonly string[]>,
): EasyGroupingResult {
  const easyCards: PublicDrawingCard[] = [];
  const seenEasy = new Set<string>();
  for (const card of cards) {
    if (card.difficulty !== "easy" || seenEasy.has(card.id)) continue;
    seenEasy.add(card.id);
    easyCards.push(card);
  }

  const withShapes = easyCards.map((card) => ({
    card,
    meta: {
      id: card.id,
      category: card.category,
      difficulty: card.difficulty,
      startingShapes: shapesById.get(card.id) ?? [],
    },
  }));

  const specs: Array<Omit<EasyShapeGroup, "drawings">> = [
    {
      id: "one-outline",
      title: "One outline",
      description:
        "Follow a single flowing contour first, like a ghost sheet hem, then add two dots for the face.",
    },
    {
      id: "circles-and-ovals",
      title: "Circles and ovals",
      description:
        "Join round shapes for planets, mushroom caps, or a turtle-shell dome, erasing only the hidden line behind the front shape.",
    },
    {
      id: "triangles-and-rectangles",
      title: "Triangles and rectangles",
      description:
        "Practice crisp straight edges with pencils, folded paper airplanes, and clean tilted wedges.",
    },
    {
      id: "easy-animals",
      title: "Easy animals",
      description:
        "Build friendly pets and woodland creatures from overlapping body and head ovals before adding ears or tails.",
    },
    {
      id: "food-and-objects",
      title: "Food and everyday objects",
      description:
        "Sketch rounded fruit like pears and berries plus simple desk and kitchen items you can practice from life.",
    },
  ];

  const assigned = new Set<string>();
  const groups: EasyShapeGroup[] = specs.map((spec) => ({
    ...spec,
    drawings: [],
  }));
  const groupById = new Map(groups.map((g) => [g.id, g]));

  // Pass 1: Assign explicit editorial pins first so signature examples land cleanly.
  for (const spec of specs) {
    const group = groupById.get(spec.id)!;
    for (const pinId of SECTION_PINS[spec.id]) {
      if (assigned.has(pinId)) continue;
      const entry = withShapes.find((item) => item.card.id === pinId);
      if (!entry) continue;
      assigned.add(pinId);
      group.drawings.push(entry.card);
    }
  }

  // Pass 2: Automatically place every remaining easy drawing into its best matching group.
  for (const entry of withShapes) {
    if (assigned.has(entry.card.id)) continue;
    const preferredOrder: EasyShapeGroup["id"][] = [
      entry.card.category === "animals" ? "easy-animals" : "food-and-objects",
      "circles-and-ovals",
      "triangles-and-rectangles",
      "one-outline",
      "easy-animals",
      "food-and-objects",
    ];
    for (const candidateId of preferredOrder) {
      if (matchesGroup(entry.meta, candidateId)) {
        assigned.add(entry.card.id);
        groupById.get(candidateId)!.drawings.push(entry.card);
        break;
      }
    }
    // Fallback guarantees no eligible easy drawing is ever dropped silently.
    if (!assigned.has(entry.card.id)) {
      assigned.add(entry.card.id);
      groupById.get("circles-and-ovals")!.drawings.push(entry.card);
    }
  }

  const nonEmptyGroups = groups.filter((g) => g.drawings.length > 0);
  const categoriesCovered = new Set(easyCards.map((c) => c.category));

  return {
    groups: nonEmptyGroups,
    coverage: {
      totalEasy: easyCards.length,
      categoryCount: categoriesCovered.size,
      nonEmptyGroupCount: nonEmptyGroups.length,
    },
  };
}
