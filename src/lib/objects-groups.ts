import type { PublicDrawingCard } from "@/types/content";

export type ObjectGroupId =
  | "desk-tools"
  | "kitchenware"
  | "music"
  | "travel"
  | "moving-parts";

export interface ObjectGroupMeta {
  id: ObjectGroupId;
  heading: string;
  description: string;
  tone: "mint" | "yellow" | "lavender" | "coral" | "neutral";
}

export const OBJECT_GROUP_DEFS: readonly ObjectGroupMeta[] = [
  {
    id: "desk-tools",
    heading: "Desk Tools",
    description: "Pencils, stationery, and flat geometric forms built from clean rectangles.",
    tone: "yellow",
  },
  {
    id: "kitchenware",
    heading: "Kitchenware",
    description: "Cups, bowls, and ceramic shapes that practice curved rims and ellipses.",
    tone: "coral",
  },
  {
    id: "music",
    heading: "Music",
    description: "Headphones, instruments, and curved acoustic silhouettes.",
    tone: "lavender",
  },
  {
    id: "travel",
    heading: "Travel",
    description: "Folded gliders, luggage, and shapes angled along a line of motion.",
    tone: "mint",
  },
  {
    id: "moving-parts",
    heading: "Things with Moving Parts",
    description: "Hinges, blades, dials, and gears showing how overlapping pieces pivot.",
    tone: "neutral",
  },
] as const;

const EXPLICIT_GROUP_BY_ID: Readonly<Record<string, ObjectGroupId>> = {
  "short-yellow-pencil": "desk-tools",
  "open-envelope": "desk-tools",
  "notebook-and-pen": "desk-tools",
  "daisy-teacup": "kitchenware",
  "ceramic-mug": "kitchenware",
  "glass-bottle": "kitchenware",
  headphones: "music",
  "violin-and-bow": "music",
  "paper-airplane": "travel",
  "brass-key": "travel",
  "travel-backpack": "travel",
  "open-scissors": "moving-parts",
  "rotary-telephone": "moving-parts",
  "folding-bicycle": "moving-parts",
  "vintage-sewing-machine": "moving-parts",
};

const TAG_TO_GROUP: readonly { group: ObjectGroupId; tags: readonly string[] }[] = [
  {
    group: "moving-parts",
    tags: ["scissors", "bicycle", "bike", "sewing", "hinge", "gear", "dial", "telephone", "mechanical", "clock", "watch"],
  },
  {
    group: "music",
    tags: ["music", "violin", "guitar", "headphones", "instrument", "piano", "drum"],
  },
  {
    group: "kitchenware",
    tags: ["teacup", "tea", "mug", "cup", "bowl", "plate", "kettle", "bottle", "kitchen", "pot", "spoon"],
  },
  {
    group: "travel",
    tags: ["airplane", "plane", "flight", "compass", "map", "backpack", "suitcase", "key", "travel", "origami", "lantern"],
  },
  {
    group: "desk-tools",
    tags: ["pencil", "pen", "stationery", "school", "book", "notebook", "envelope", "letter", "ruler", "eraser", "desk"],
  },
];

export interface ObjectGroupResult<T> extends ObjectGroupMeta {
  drawings: T[];
}

export interface BuildObjectGroupsOutput<T> {
  /** Only non-empty groups so the page never renders a blank H2 section. */
  groups: ObjectGroupResult<T>[];
  /** Unassigned objects kept separately if tags do not match a named group yet. */
  unassigned: T[];
  coverage: {
    totalObjects: number;
    groupCount: number;
  };
}

function classifyObject(
  drawing: Pick<PublicDrawingCard, "id" | "tags">,
): ObjectGroupId | null {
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
 * Groups `objects` drawings deterministically into the five editorial subject
 * groups with zero duplicate IDs across sibling groups and zero empty H2s.
 */
export function buildObjectGroups<
  T extends Pick<PublicDrawingCard, "id" | "category" | "tags">,
>(drawings: readonly T[]): BuildObjectGroupsOutput<T> {
  const buckets = new Map<ObjectGroupId, T[]>();
  for (const def of OBJECT_GROUP_DEFS) {
    buckets.set(def.id, []);
  }
  const unassigned: T[] = [];
  const seen = new Set<string>();

  for (const drawing of drawings) {
    if (drawing.category !== "objects") continue;
    if (seen.has(drawing.id)) continue;
    seen.add(drawing.id);

    const groupId = classifyObject(drawing);
    if (groupId) {
      buckets.get(groupId)!.push(drawing);
    } else {
      unassigned.push(drawing);
    }
  }

  const groups: ObjectGroupResult<T>[] = OBJECT_GROUP_DEFS.map((def) => ({
    ...def,
    drawings: buckets.get(def.id) ?? [],
  })).filter((g) => g.drawings.length > 0);

  return {
    groups,
    unassigned,
    coverage: {
      totalObjects: seen.size,
      groupCount: groups.length,
    },
  };
}
