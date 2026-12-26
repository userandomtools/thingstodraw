import type { PublicDrawingCard } from "@/types/content";

export type FoodGroupId = "fruit" | "snacks" | "desserts" | "meals" | "drinks";

export interface FoodGroupMeta {
  id: FoodGroupId;
  heading: string;
  description: string;
  tone: "mint" | "yellow" | "lavender" | "coral" | "neutral";
}

export const FOOD_GROUP_DEFS: readonly FoodGroupMeta[] = [
  {
    id: "fruit",
    heading: "Fruit",
    description: "Berries, wedges, pears, cherries, and avocados built from soft triangles and ovals.",
    tone: "coral",
  },
  {
    id: "snacks",
    heading: "Snacks",
    description: "Croissants, toast, fried eggs, and braided loaves practicing layered crusts.",
    tone: "yellow",
  },
  {
    id: "desserts",
    heading: "Desserts",
    description: "Doughnuts, popsicles, and stacked pancakes with icing drips and nested ovals.",
    tone: "lavender",
  },
  {
    id: "meals",
    heading: "Meals",
    description: "Pizza slices, sushi rolls, tacos, noodles, and layered sandwiches.",
    tone: "mint",
  },
  {
    id: "drinks",
    heading: "Drinks",
    description: "Bubble tea and iced lemonade exploring glass ellipses, pearls, and bent straws.",
    tone: "neutral",
  },
] as const;

const EXPLICIT_GROUP_BY_ID: Readonly<Record<string, FoodGroupId>> = {
  "smiling-strawberry": "fruit",
  "watermelon-wedge": "fruit",
  "whole-pear": "fruit",
  "twin-cherries": "fruit",
  "open-avocado": "fruit",
  "fruit-market-basket": "fruit",
  croissant: "snacks",
  "fried-egg": "snacks",
  "toast-with-jam": "snacks",
  "braided-loaf": "snacks",
  "glazed-doughnut": "desserts",
  "striped-popsicle": "desserts",
  "stack-of-pancakes": "desserts",
  "pizza-slice": "meals",
  "sushi-roll": "meals",
  "taco-with-lettuce": "meals",
  "bowl-of-noodles": "meals",
  "layered-sandwich": "meals",
  "bubble-tea": "drinks",
  "glass-of-lemonade": "drinks",
};

const TAG_TO_GROUP: readonly { group: FoodGroupId; tags: readonly string[] }[] = [
  {
    group: "drinks",
    tags: ["drink", "tea", "boba", "bubble-tea", "lemonade", "juice", "smoothie", "soda", "cup"],
  },
  {
    group: "desserts",
    tags: ["dessert", "doughnut", "donut", "popsicle", "pancake", "cake", "cookie", "ice-cream", "sweet"],
  },
  {
    group: "meals",
    tags: ["meal", "pizza", "sushi", "taco", "noodle", "noodles", "ramen", "sandwich", "burger"],
  },
  {
    group: "fruit",
    tags: ["fruit", "berry", "strawberry", "watermelon", "pear", "cherry", "cherries", "avocado", "apple", "banana"],
  },
  {
    group: "snacks",
    tags: ["snack", "croissant", "bread", "loaf", "toast", "egg", "pastry", "bakery"],
  },
];

export interface FoodGroupResult<T> extends FoodGroupMeta {
  drawings: T[];
}

export interface BuildFoodGroupsOutput<T> {
  /** Only non-empty groups so the page never renders a blank H2 section. */
  groups: FoodGroupResult<T>[];
  unassigned: T[];
  coverage: {
    totalFood: number;
    groupCount: number;
  };
}

function classifyFood(
  drawing: Pick<PublicDrawingCard, "id" | "tags">,
): FoodGroupId | null {
  const mapped = EXPLICIT_GROUP_BY_ID[drawing.id];
  if (mapped) return mapped;

  const tagSet = new Set(drawing.tags.map((t) => t.toLowerCase()));
  for (const rule of TAG_TO_GROUP) {
    if (rule.tags.some((t) => tagSet.has(t))) {
      return rule.group;
    }
  }
  return null;
}

/**
 * Groups `food` drawings deterministically into the five editorial groups
 * with zero duplicate IDs across sibling groups and zero empty H2s.
 */
export function buildFoodGroups<
  T extends Pick<PublicDrawingCard, "id" | "category" | "tags">,
>(drawings: readonly T[]): BuildFoodGroupsOutput<T> {
  const buckets = new Map<FoodGroupId, T[]>();
  for (const def of FOOD_GROUP_DEFS) {
    buckets.set(def.id, []);
  }
  const unassigned: T[] = [];
  const seen = new Set<string>();

  for (const drawing of drawings) {
    if (drawing.category !== "food") continue;
    if (seen.has(drawing.id)) continue;
    seen.add(drawing.id);

    const groupId = classifyFood(drawing);
    if (groupId) {
      buckets.get(groupId)!.push(drawing);
    } else {
      unassigned.push(drawing);
    }
  }

  const groups: FoodGroupResult<T>[] = FOOD_GROUP_DEFS.map((def) => ({
    ...def,
    drawings: buckets.get(def.id) ?? [],
  })).filter((g) => g.drawings.length > 0);

  return {
    groups,
    unassigned,
    coverage: {
      totalFood: seen.size,
      groupCount: groups.length,
    },
  };
}
